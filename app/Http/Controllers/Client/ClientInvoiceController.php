<?php

namespace App\Http\Controllers\Client;

use App\Enums\InvoiceStatus;
use App\Http\Controllers\Controller;
use Barryvdh\DomPDF\Facade\Pdf;
use Illuminate\Http\Request;
use Inertia\Inertia;
use Inertia\Response;
use Symfony\Component\HttpFoundation\Response as HttpResponse;

class ClientInvoiceController extends Controller
{
    public function index(Request $request): Response
    {
        $customer = $request->user('customer');
        $organization = $customer->organization;

        $invoices = $customer
            ->invoices()
            // Un brouillon n'a jamais été communiqué au client : jamais visible dans le portail,
            // seuls les statuts déjà émis/envoyés/payés/annulés le sont.
            ->where('status', '!=', InvoiceStatus::Draft->value)
            // Retour terrain (2026-12-26) : "cash to employee" ne doit jamais afficher les
            // coordonnées de paiement de l'entreprise ni le bouton "submit proof" — ces deux-là
            // n'ont de sens que pour "pay directly" (voir la page). `payment_collection_method`
            // vit sur l'`Appointment`, pas sur `Invoice` elle-même.
            ->with('appointment.assignedMembers.user:id,name')
            ->orderByDesc('issue_date')
            ->get(['id', 'invoice_number', 'status', 'issue_date', 'due_date', 'total_amount', 'currency', 'appointment_id'])
            ->map(fn ($invoice) => [
                'id' => $invoice->id,
                'invoice_number' => $invoice->invoice_number,
                'status' => $invoice->status->value,
                'status_label' => $invoice->status->label(),
                'issue_date' => $invoice->issue_date,
                'due_date' => $invoice->due_date,
                'total_amount' => $invoice->total_amount,
                'currency' => $invoice->currency,
                'payment_collection_method' => $invoice->appointment?->payment_collection_method?->value,
                'employee_name' => $invoice->appointment?->assignedMembers->first()?->user->name,
            ]);

        return Inertia::render('client/invoices/index', [
            'invoices' => $invoices,
            'paymentDetails' => [
                'mobile_money_number' => $organization?->payment_mobile_money_number,
                'mobile_money_network' => $organization?->payment_mobile_money_network,
                'beneficiary_name' => $organization?->payment_beneficiary_name,
                'bank_name' => $organization?->payment_bank_name,
                'bank_account_name' => $organization?->payment_bank_account_name,
                'bank_account_number' => $organization?->payment_bank_account_number,
                'card_link' => $organization?->payment_card_link,
                'cash_accepted' => (bool) $organization?->payment_cash_accepted,
                'instructions' => $organization?->payment_instructions,
            ],
        ]);
    }

    /**
     * Lot 8b : PDF téléchargeable par le client, avant et après paiement — TOUJOURS résolu via
     * la relation `$customer->invoices()` (jamais `Invoice::findOrFail()` seul), même principe
     * d'isolation que le reste du portail client : le Global Scope organisation ne suffit pas à
     * isoler un client des AUTRES clients de la même organisation.
     */
    public function downloadPdf(Request $request, int $invoice): HttpResponse
    {
        $customer = $request->user('customer');

        $invoiceModel = $customer->invoices()
            ->where('status', '!=', InvoiceStatus::Draft->value)
            ->with(['items', 'customer', 'payments'])
            ->findOrFail($invoice);

        $pdf = Pdf::loadView('pdf.invoice', [
            'invoice' => $invoiceModel,
            'organization' => $customer->organization,
            'paidAt' => $invoiceModel->payments->max('paid_at'),
        ]);

        return $pdf->download("{$invoiceModel->invoice_number}.pdf");
    }
}
