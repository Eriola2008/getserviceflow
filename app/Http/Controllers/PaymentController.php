<?php

namespace App\Http\Controllers;

use App\Models\Customer;
use App\Models\Payment;
use Illuminate\Http\Request;
use Illuminate\Support\Facades\Gate;
use Inertia\Inertia;
use Inertia\Response;

/**
 * 07_UI_UX_SPECIFICATIONS.md §12.1 : historique des paiements, tous clients/factures confondus —
 * lecture seule, aucune action (`PaymentPolicy` n'expose ni `update` ni `delete`, un paiement
 * enregistré est immuable). L'enregistrement lui-même reste exclusivement accessible depuis la
 * fiche d'une facture (`InvoiceController::recordPayment`), jamais depuis cette page.
 */
class PaymentController extends Controller
{
    public function index(Request $request): Response
    {
        Gate::authorize('viewAny', Payment::class);

        $customerId = $request->input('customer_id');
        $paymentMethod = $request->string('payment_method')->toString();

        $payments = Payment::query()
            ->with(['customer:id,name', 'invoice:id,invoice_number', 'receivedBy:id,name'])
            ->when(is_numeric($customerId), fn ($query) => $query->where('customer_id', $customerId))
            ->when($paymentMethod !== '', fn ($query) => $query->where('payment_method', $paymentMethod))
            ->orderByDesc('paid_at')
            ->paginate(15)
            ->withQueryString();

        return Inertia::render('payments/index', [
            'payments' => $payments,
            'customers' => Customer::query()->active()->orderBy('name')->get(['id', 'name']),
            'filters' => [
                'customer_id' => $customerId,
                'payment_method' => $paymentMethod,
            ],
        ]);
    }
}
