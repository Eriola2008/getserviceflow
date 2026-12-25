<?php

namespace App\Http\Controllers;

use App\Actions\Invoices\SubmitCashReceivedDeclaration;
use App\Enums\InvoiceStatus;
use App\Enums\PaymentCollectionMethod;
use App\Exceptions\Invoices\InvalidInvoiceTransitionException;
use App\Models\Appointment;
use App\Models\Invoice;
use App\Models\OrganizationMember;
use Illuminate\Http\RedirectResponse;
use Illuminate\Http\Request;
use Illuminate\Support\Facades\Gate;
use Inertia\Inertia;
use Inertia\Response;

/**
 * Correctif de précision (2026-12-25) : page "Payments" de l'espace employé simplifié (Lot 3) —
 * montants en espèces à encaisser sur SES propres missions uniquement, jamais les finances
 * globales de l'organisation (`InvoicePolicy`/`PaymentPolicy` restent FULL owner/FULL
 * manager/NONE employee, inchangées — cette page ne les contourne pas, elle scope explicitement
 * via les affectations de l'employé, même patron que `AppointmentController::index()`).
 */
class CashCollectionController extends Controller
{
    public function index(Request $request): Response
    {
        Gate::authorize('viewAny', Appointment::class);

        $memberId = $this->assignedMemberId($request);

        $invoices = Invoice::query()
            ->whereIn('status', [InvoiceStatus::Issued, InvoiceStatus::Sent, InvoiceStatus::PaymentPendingVerification])
            ->whereHas('appointment', fn ($query) => $query
                ->where('payment_collection_method', PaymentCollectionMethod::CashToEmployee)
                ->whereHas('assignments', fn ($assignmentQuery) => $assignmentQuery->where('organization_member_id', $memberId)))
            ->with(['customer:id,name', 'appointment:id,title'])
            ->orderBy('due_date')
            ->get()
            ->map(fn (Invoice $invoice) => [
                'id' => $invoice->id,
                'invoice_number' => $invoice->invoice_number,
                'customer_name' => $invoice->customer?->name,
                'job_title' => $invoice->appointment?->title,
                'total_amount' => $invoice->total_amount,
                'currency' => $invoice->currency,
                'status' => $invoice->status->value,
                'status_label' => $invoice->status->label(),
                'due_date' => $invoice->due_date,
                'can_declare' => in_array($invoice->status, [InvoiceStatus::Issued, InvoiceStatus::Sent], true),
            ]);

        return Inertia::render('collections/index', [
            'invoices' => $invoices,
        ]);
    }

    public function declare(Request $request, int $invoice, SubmitCashReceivedDeclaration $action): RedirectResponse
    {
        Gate::authorize('viewAny', Appointment::class);

        $memberId = $this->assignedMemberId($request);

        $member = OrganizationMember::findOrFail($memberId);

        $invoiceModel = Invoice::query()
            ->whereIn('status', [InvoiceStatus::Issued, InvoiceStatus::Sent])
            ->whereHas('appointment', fn ($query) => $query
                ->where('payment_collection_method', PaymentCollectionMethod::CashToEmployee)
                ->whereHas('assignments', fn ($assignmentQuery) => $assignmentQuery->where('organization_member_id', $memberId)))
            ->findOrFail($invoice);

        $validated = $request->validate([
            'amount' => ['required', 'numeric', 'min:0.01'],
            'photo' => ['nullable', 'image', 'max:8192'],
        ]);

        try {
            $action->handle($invoiceModel, $member, $validated['amount'], $request->file('photo'));
        } catch (InvalidInvoiceTransitionException $exception) {
            Inertia::flash('toast', ['type' => 'error', 'message' => $exception->getMessage()]);

            return back();
        }

        Inertia::flash('toast', ['type' => 'success', 'message' => 'Cash received declared — awaiting validation.']);

        return back();
    }

    private function assignedMemberId(Request $request): ?int
    {
        return OrganizationMember::query()
            ->where('organization_id', $request->user()->activeOrganization()?->id)
            ->where('user_id', $request->user()->id)
            ->value('id');
    }
}
