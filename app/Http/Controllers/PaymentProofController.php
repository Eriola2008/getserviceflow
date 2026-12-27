<?php

namespace App\Http\Controllers;

use App\Actions\Invoices\DeclinePaymentProof;
use App\Actions\Invoices\ValidatePaymentProof;
use App\Exceptions\Invoices\InvalidInvoiceTransitionException;
use App\Exceptions\Subscriptions\AppointmentLimitExceededException;
use App\Models\PaymentProof;
use Illuminate\Http\RedirectResponse;
use Illuminate\Http\Request;
use Illuminate\Support\Facades\Gate;
use Illuminate\Support\Facades\Storage;
use Inertia\Inertia;
use Symfony\Component\HttpFoundation\StreamedResponse;

/**
 * Lot 8c (2026-12-25) : owner/manager seulement (voir `PaymentProofPolicy`), jamais l'employé —
 * ni les preuves des autres employés, ni les finances globales (demande explicite de l'espace
 * employé simplifié, Lot 3).
 */
class PaymentProofController extends Controller
{
    public function showPhoto(int $proof): StreamedResponse
    {
        $proof = PaymentProof::findOrFail($proof);

        Gate::authorize('view', $proof);

        abort_unless($proof->hasPhoto(), 404);

        return Storage::disk($proof->photo_disk)->response($proof->photo_path, null, [
            'Content-Type' => $proof->photo_mime_type,
        ]);
    }

    public function validate(Request $request, int $proof, ValidatePaymentProof $action): RedirectResponse
    {
        $proofModel = PaymentProof::findOrFail($proof);

        Gate::authorize('review', $proofModel);

        try {
            $invoice = $action->handle($proofModel, $request->user());
        } catch (InvalidInvoiceTransitionException|AppointmentLimitExceededException $exception) {
            // Flux de paiement complet (2026-12-27) : pour un paiement "avant le travail", valider
            // la preuve crée aussi la vraie mission — si l'organisation a atteint sa limite
            // d'abonnement à cet instant précis, toute la transaction annule (facture non payée,
            // preuve toujours en attente, voir `ValidatePaymentProof`) ; l'owner voit une erreur
            // claire plutôt qu'une page cassée.
            Inertia::flash('toast', ['type' => 'error', 'message' => $exception->getMessage()]);

            return back();
        }

        Inertia::flash('toast', ['type' => 'success', 'message' => 'Payment validated — invoice marked as paid.']);

        return to_route('invoices.edit', $invoice->id);
    }

    public function decline(Request $request, int $proof, DeclinePaymentProof $action): RedirectResponse
    {
        $proofModel = PaymentProof::findOrFail($proof);

        Gate::authorize('review', $proofModel);

        $validated = $request->validate([
            'reason' => ['required', 'string', 'max:1000'],
        ]);

        $invoice = $action->handle($proofModel, $request->user(), $validated['reason']);

        Inertia::flash('toast', ['type' => 'success', 'message' => 'Payment proof declined.']);

        return to_route('invoices.edit', $invoice->id);
    }
}
