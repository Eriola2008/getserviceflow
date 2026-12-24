<?php

namespace App\Http\Controllers\Client;

use App\Http\Controllers\Controller;
use Illuminate\Http\RedirectResponse;
use Illuminate\Http\Request;
use Inertia\Inertia;
use Inertia\Response;

class ClientContractController extends Controller
{
    public function index(Request $request): Response
    {
        $contracts = $request->user('customer')
            ->contracts()
            ->with('service:id,name')
            ->orderByDesc('start_date')
            ->get(['id', 'title', 'unit_price', 'currency', 'status', 'start_date', 'end_date', 'service_id', 'signed_at'])
            ->map(fn ($contract) => [
                'id' => $contract->id,
                'title' => $contract->title,
                'service_name' => $contract->service?->name,
                'unit_price' => $contract->unit_price,
                'currency' => $contract->currency,
                'status' => $contract->status->value,
                'status_label' => $contract->status->label(),
                'start_date' => $contract->start_date,
                'end_date' => $contract->end_date,
                'signed_at' => $contract->signed_at,
            ]);

        return Inertia::render('client/contracts/index', [
            'contracts' => $contracts,
        ]);
    }

    /**
     * Simple acceptance timestamp — never a cryptographic/legal e-signature (see the migration
     * that added `signed_at`). Only meaningful once, and only while the contract is still active.
     */
    public function sign(Request $request, int $contract): RedirectResponse
    {
        $contract = $request->user('customer')->contracts()->findOrFail($contract);

        abort_unless($contract->status->value === 'active', 409);

        if ($contract->signed_at === null) {
            $contract->update(['signed_at' => now()]);
        }

        Inertia::flash('toast', ['type' => 'success', 'message' => 'Contract accepted — thank you!']);

        return back();
    }
}
