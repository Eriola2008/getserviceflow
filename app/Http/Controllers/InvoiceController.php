<?php

namespace App\Http\Controllers;

use App\Actions\Invoices\CancelInvoice;
use App\Actions\Invoices\CreateInvoice;
use App\Actions\Invoices\DeleteInvoice;
use App\Actions\Invoices\IssueInvoice;
use App\Actions\Invoices\RecordPayment;
use App\Actions\Invoices\SendInvoice;
use App\Actions\Invoices\UpdateInvoice;
use App\Exceptions\Invoices\InvalidInvoiceTransitionException;
use App\Exceptions\Invoices\InvoiceNotPayableException;
use App\Exceptions\Invoices\PaymentExceedsBalanceException;
use App\Http\Requests\Invoices\RecordPaymentRequest;
use App\Http\Requests\Invoices\StoreInvoiceRequest;
use App\Http\Requests\Invoices\UpdateInvoiceRequest;
use App\Models\Appointment;
use App\Models\Customer;
use App\Models\Invoice;
use App\Models\Service;
use App\Support\PaymentDetailsPresenter;
use Barryvdh\DomPDF\Facade\Pdf;
use Illuminate\Http\RedirectResponse;
use Illuminate\Http\Request;
use Illuminate\Support\Facades\Gate;
use Inertia\Inertia;
use Inertia\Response;
use Symfony\Component\HttpFoundation\Response as HttpResponse;

class InvoiceController extends Controller
{
    public function index(Request $request): Response
    {
        Gate::authorize('viewAny', Invoice::class);

        $status = $request->string('status')->toString() ?: 'all';
        $customerId = $request->input('customer_id');
        $search = $request->string('search')->toString();

        $invoices = Invoice::query()
            ->with('customer:id,name')
            ->when($status !== 'all', fn ($query) => $query->where('status', $status))
            ->when(is_numeric($customerId), fn ($query) => $query->where('customer_id', $customerId))
            ->when($search !== '', function ($query) use ($search) {
                $needle = '%'.mb_strtolower($search).'%';

                $query->whereRaw('LOWER(invoice_number) LIKE ?', [$needle]);
            })
            ->orderByDesc('created_at')
            ->paginate(15)
            ->withQueryString()
            ->through(fn (Invoice $invoice) => $this->presentInvoice($invoice, $request));

        return Inertia::render('invoices/index', [
            'invoices' => $invoices,
            'customers' => Customer::query()->active()->orderBy('name')->get(['id', 'name']),
            'filters' => [
                'status' => $status,
                'customer_id' => $customerId,
                'search' => $search,
            ],
        ]);
    }

    public function create(Request $request): Response
    {
        Gate::authorize('create', Invoice::class);

        return Inertia::render('invoices/create', [
            'customers' => Customer::query()->active()->orderBy('name')->get(['id', 'name']),
            'services' => Service::query()->where('is_active', true)->orderBy('name')->get([
                'id', 'name', 'default_price', 'default_tax_rate', 'currency',
            ]),
            'defaultCurrency' => $request->user()->activeOrganization()?->currency,
            // Correctif de précision (2026-12-25) : facture pré-remplie depuis une mission
            // terminée/validée (bouton "Create invoice" sur `appointments/edit.tsx`) — client,
            // description et PRIX ACCEPTÉ (`unit_price`, seule source de vérité : déjà mis à jour
            // par une éventuelle validation d'ajustement sur place, voir `ApprovePriceAdjustment`)
            // pré-remplis, jamais retapés à la main. Reste entièrement modifiable avant émission.
            'prefillFromAppointment' => $this->prefillFromAppointment($request),
        ]);
    }

    /**
     * @return array<string, mixed>|null
     */
    private function prefillFromAppointment(Request $request): ?array
    {
        $appointmentId = $request->integer('appointment');

        if ($appointmentId === 0) {
            return null;
        }

        $appointment = Appointment::query()
            ->where('status', 'completed')
            ->with('service:id,name')
            ->find($appointmentId);

        if ($appointment === null) {
            return null;
        }

        return [
            'appointment_id' => $appointment->id,
            'customer_id' => $appointment->customer_id,
            'currency' => $appointment->currency,
            'item' => [
                'service_id' => $appointment->service_id,
                'description' => $appointment->service?->name ?? $appointment->title,
                'quantity' => 1,
                'unit_price' => (string) $appointment->unit_price,
                'tax_rate' => (string) $appointment->tax_rate,
            ],
        ];
    }

    public function store(StoreInvoiceRequest $request, CreateInvoice $action): RedirectResponse
    {
        $invoice = $action->handle($request->user(), $request->validated());

        Inertia::flash('toast', ['type' => 'success', 'message' => 'Invoice created.']);

        return to_route('invoices.edit', $invoice->id);
    }

    /**
     * $invoice résolu manuellement (pas de liaison implicite de route), même convention que
     * ContractController::edit(). Sert aussi de page de détail une fois émise (lignes désactivées,
     * actions de transition et paiements affichés).
     */
    public function edit(Request $request, int $invoice): Response
    {
        $invoice = Invoice::with([
            'customer:id,name',
            'appointment:id,scheduled_start_at',
            'contract:id,title',
            'items' => fn ($query) => $query->orderBy('position'),
            'payments' => fn ($query) => $query->with('receivedBy:id,name')->orderByDesc('paid_at'),
            'paymentProofs' => fn ($query) => $query
                ->with(['submittedByCustomer:id,name', 'submittedByMember.user:id,name', 'reviewedBy:id,name'])
                ->orderByDesc('created_at'),
        ])->findOrFail($invoice);

        Gate::authorize('view', $invoice);

        return Inertia::render('invoices/edit', [
            'invoice' => $this->presentInvoice($invoice, $request),
        ]);
    }

    public function update(UpdateInvoiceRequest $request, int $invoice, UpdateInvoice $action): RedirectResponse
    {
        $invoice = Invoice::findOrFail($invoice);

        Gate::authorize('update', $invoice);

        $action->handle($invoice, $request->validated(), $request->user());

        Inertia::flash('toast', ['type' => 'success', 'message' => 'Invoice updated.']);

        return to_route('invoices.edit', $invoice->id);
    }

    public function destroy(Request $request, int $invoice, DeleteInvoice $action): RedirectResponse
    {
        $invoice = Invoice::findOrFail($invoice);

        Gate::authorize('delete', $invoice);

        $action->handle($invoice, $request->user());

        Inertia::flash('toast', ['type' => 'success', 'message' => 'Invoice deleted.']);

        return to_route('invoices.index');
    }

    public function issue(Request $request, int $invoice, IssueInvoice $action): RedirectResponse
    {
        return $this->transition($request, $invoice, $action, 'Invoice issued.');
    }

    public function send(Request $request, int $invoice, SendInvoice $action): RedirectResponse
    {
        return $this->transition($request, $invoice, $action, 'Invoice sent.');
    }

    public function cancel(Request $request, int $invoice, CancelInvoice $action): RedirectResponse
    {
        return $this->transition($request, $invoice, $action, 'Invoice cancelled.');
    }

    /**
     * @param  IssueInvoice|SendInvoice|CancelInvoice  $action
     */
    private function transition(Request $request, int $invoice, $action, string $successMessage): RedirectResponse
    {
        $invoice = Invoice::findOrFail($invoice);

        Gate::authorize('updateStatus', $invoice);

        try {
            $action->handle($invoice, $request->user());
        } catch (InvalidInvoiceTransitionException $exception) {
            Inertia::flash('toast', ['type' => 'error', 'message' => $exception->getMessage()]);

            return back();
        }

        Inertia::flash('toast', ['type' => 'success', 'message' => $successMessage]);

        return back();
    }

    /**
     * Refonte des moyens de réception (2026-12-28) : le côté client pouvait déjà télécharger le
     * PDF (`ClientInvoiceController::downloadPdf()`) — le côté entreprise ne le pouvait pas du
     * tout, gap confirmé pendant la reconnaissance. Même template, même construction de props.
     */
    public function downloadPdf(int $invoice): HttpResponse
    {
        $invoiceModel = Invoice::with(['items', 'customer', 'payments'])->findOrFail($invoice);

        Gate::authorize('view', $invoiceModel);

        $pdf = Pdf::loadView('pdf.invoice', [
            'invoice' => $invoiceModel,
            'organization' => $invoiceModel->organization,
            'payment' => $invoiceModel->payments->sortByDesc('paid_at')->first(),
            'paymentDetails' => PaymentDetailsPresenter::present($invoiceModel->organization),
        ]);

        return $pdf->download("{$invoiceModel->invoice_number}.pdf");
    }

    public function recordPayment(RecordPaymentRequest $request, int $invoice, RecordPayment $action): RedirectResponse
    {
        $invoice = Invoice::findOrFail($invoice);

        Gate::authorize('recordPayment', $invoice);

        try {
            $action->handle($invoice, $request->validated(), $request->user());
        } catch (InvoiceNotPayableException|PaymentExceedsBalanceException $exception) {
            Inertia::flash('toast', ['type' => 'error', 'message' => $exception->getMessage()]);

            return back();
        }

        Inertia::flash('toast', ['type' => 'success', 'message' => 'Payment recorded.']);

        return back();
    }

    /**
     * `amount_paid`/`balance_due`/`is_overdue` ne sont jamais des colonnes stockées
     * (décision Phase 9, `Invoice::amountPaid()`/`balanceDue()`/`isOverdue()`) — toujours
     * recalculées ici avant exposition au client.
     *
     * @return array<string, mixed>
     */
    private function presentInvoice(Invoice $invoice, Request $request): array
    {
        return [
            ...$invoice->toArray(),
            'amount_paid' => $invoice->amountPaid(),
            'balance_due' => $invoice->balanceDue(),
            'is_overdue' => $invoice->isOverdue(),
            'can' => [
                'update' => $request->user()->can('update', $invoice),
                'delete' => $request->user()->can('delete', $invoice),
                'updateStatus' => $request->user()->can('updateStatus', $invoice),
                'recordPayment' => $request->user()->can('recordPayment', $invoice),
            ],
            // Lot 8c : jamais `photo_disk`/`photo_path` bruts (détails de stockage serveur,
            // jamais exposés) — uniquement une URL Gate-protégée via `payment-proofs.photo`.
            'payment_proofs' => $invoice->paymentProofs->map(fn ($proof) => [
                'id' => $proof->id,
                'submitted_by' => $proof->submittedByCustomer?->name ?? $proof->submittedByMember?->user?->name,
                'submitted_by_type' => $proof->submitted_by_customer_id !== null ? 'customer' : 'employee',
                'amount' => $proof->amount,
                'paid_at' => $proof->paid_at,
                'payment_method' => $proof->payment_method->value,
                'payment_method_label' => $proof->payment_method->label(),
                'payment_reference' => $proof->payment_reference,
                'photo_url' => $proof->hasPhoto() ? route('payment-proofs.photo', $proof) : null,
                'status' => $proof->status->value,
                'status_label' => $proof->status->label(),
                'decline_reason' => $proof->decline_reason,
                'reviewed_by' => $proof->reviewedBy?->name,
                'reviewed_at' => $proof->reviewed_at,
                'created_at' => $proof->created_at,
                'can' => [
                    'review' => $proof->status->value === 'pending' && $request->user()->can('review', $proof),
                ],
            ]),
        ];
    }
}
