<?php

namespace App\Http\Controllers\Client;

use App\Http\Controllers\Controller;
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
            ->get(['id', 'title', 'unit_price', 'currency', 'status', 'start_date', 'end_date', 'service_id'])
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
            ]);

        return Inertia::render('client/contracts/index', [
            'contracts' => $contracts,
        ]);
    }
}
