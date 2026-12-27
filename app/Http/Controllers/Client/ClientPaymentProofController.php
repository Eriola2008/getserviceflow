<?php

namespace App\Http\Controllers\Client;

use App\Actions\Invoices\SubmitPaymentProof;
use App\Enums\InvoiceStatus;
use App\Enums\PaymentMethod;
use App\Exceptions\Invoices\InvalidInvoiceTransitionException;
use App\Http\Controllers\Controller;
use Illuminate\Http\RedirectResponse;
use Illuminate\Http\Request;
use Illuminate\Validation\Rule;
use Inertia\Inertia;

/**
 * Lot 8c (2026-12-25) : TOUJOURS `$request->user('customer')->invoices()` pour résoudre une
 * facture, jamais `Invoice::findOrFail()` seul — même raisonnement d'isolation que tous les
 * autres contrôleurs `Client\*`.
 */
class ClientPaymentProofController extends Controller
{
    public function store(Request $request, int $invoice, SubmitPaymentProof $action): RedirectResponse
    {
        $customer = $request->user('customer');

        $invoiceModel = $customer->invoices()
            ->whereIn('status', [InvoiceStatus::Issued->value, InvoiceStatus::Sent->value])
            ->findOrFail($invoice);

        // Flux de paiement complet (2026-12-27) : "un clic, caméra ou galerie, sans formulaire
        // compliqué" — `amount`/`paid_at` ne sont plus saisis par le client, voir
        // `SubmitPaymentProof` pour leur calcul (solde dû / aujourd'hui).
        $validated = $request->validate([
            'payment_method' => ['required', Rule::enum(PaymentMethod::class)],
            'payment_reference' => ['nullable', 'string', 'max:255'],
            'photo' => ['required', 'image', 'max:8192'],
        ]);

        try {
            $action->handle($invoiceModel, $customer, $validated, $request->file('photo'));
        } catch (InvalidInvoiceTransitionException $exception) {
            Inertia::flash('toast', ['type' => 'error', 'message' => $exception->getMessage()]);

            return back();
        }

        Inertia::flash('toast', [
            'type' => 'success',
            'message' => "We've received your payment proof — we'll confirm it shortly.",
        ]);

        return back();
    }
}
