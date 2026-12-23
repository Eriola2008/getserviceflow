<?php

namespace App\Http\Controllers\Client;

use App\Enums\InvoiceStatus;
use App\Http\Controllers\Controller;
use Illuminate\Http\Request;
use Inertia\Inertia;
use Inertia\Response;

class ClientInvoiceController extends Controller
{
    public function index(Request $request): Response
    {
        $invoices = $request->user('customer')
            ->invoices()
            // Un brouillon n'a jamais été communiqué au client : jamais visible dans le portail,
            // seuls les statuts déjà émis/envoyés/payés/annulés le sont.
            ->where('status', '!=', InvoiceStatus::Draft->value)
            ->orderByDesc('issue_date')
            ->get(['id', 'invoice_number', 'status', 'issue_date', 'due_date', 'total_amount', 'currency'])
            ->map(fn ($invoice) => [
                'id' => $invoice->id,
                'invoice_number' => $invoice->invoice_number,
                'status' => $invoice->status->value,
                'status_label' => $invoice->status->label(),
                'issue_date' => $invoice->issue_date,
                'due_date' => $invoice->due_date,
                'total_amount' => $invoice->total_amount,
                'currency' => $invoice->currency,
            ]);

        return Inertia::render('client/invoices/index', [
            'invoices' => $invoices,
        ]);
    }
}
