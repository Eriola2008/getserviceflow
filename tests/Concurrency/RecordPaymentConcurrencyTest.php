<?php

use App\Actions\Invoices\RecordPayment;
use App\Exceptions\Invoices\PaymentExceedsBalanceException;
use App\Models\Customer;
use App\Models\Invoice;
use App\Models\Organization;
use App\Models\OrganizationMember;
use App\Models\User;
use App\Support\TenantContext;
use Illuminate\Database\QueryException;
use Illuminate\Support\Facades\DB;

/**
 * Valide la sérialisation RÉELLE (deux connexions PostgreSQL distinctes) de l'enregistrement de
 * paiements (`RecordPayment`, 06_BUSINESS_LOGIC.md §10.5). Même raison de ne pas utiliser
 * RefreshDatabase que tests/Concurrency/ContractTransitionConcurrencyTest.php — ignoré sous
 * SQLite, exécuté contre `serviceflow_test` :
 *
 *   DB_CONNECTION=pgsql DB_DATABASE=serviceflow_test APP_ENV=testing php artisan test \
 *     --filter=RecordPaymentConcurrencyTest
 */
beforeEach(function () {
    if (DB::connection()->getDriverName() !== 'pgsql') {
        $this->markTestSkipped(
            'Test de concurrence réelle : nécessite PostgreSQL (DB_CONNECTION=pgsql '
            .'DB_DATABASE=serviceflow_test). Ignoré sous SQLite, non représentatif ici.'
        );
    }
});

afterEach(function () {
    app(TenantContext::class)->markUnresolved();

    if (DB::connection()->getDriverName() === 'pgsql' && isset($this->organizationId)) {
        DB::table('activity_logs')->where('organization_id', $this->organizationId)->delete();
        DB::table('payments')->where('organization_id', $this->organizationId)->delete();
        DB::table('invoices')->where('organization_id', $this->organizationId)->delete();
        DB::table('customers')->where('organization_id', $this->organizationId)->delete();
        $userIds = DB::table('organization_members')->where('organization_id', $this->organizationId)->pluck('user_id');
        DB::table('organization_members')->where('organization_id', $this->organizationId)->delete();
        DB::table('organizations')->where('id', $this->organizationId)->delete();
        DB::table('users')->whereIn('id', $userIds)->delete();
    }
});

function makeIssuedInvoiceForPaymentConcurrency(float $totalAmount): array
{
    $organization = Organization::factory()->create();
    $owner = User::factory()->create();

    OrganizationMember::factory()->owner()->create([
        'organization_id' => $organization->id,
        'user_id' => $owner->id,
    ]);

    app(TenantContext::class)->setOrganization($organization->id);

    $customer = Customer::factory()->create(['organization_id' => $organization->id]);
    $invoice = Invoice::factory()->issued()->create([
        'organization_id' => $organization->id,
        'customer_id' => $customer->id,
        'total_amount' => $totalAmount,
    ]);

    return [$organization, $owner, $invoice];
}

it('blocks a concurrent payment while another transaction holds the invoice row lock, then recomputes the balance against the fresh state', function () {
    [$organization, $owner, $invoice] = makeIssuedInvoiceForPaymentConcurrency(100.0);
    $this->organizationId = $organization->id;

    config(['database.connections.pgsql_concurrent' => config('database.connections.pgsql')]);
    $second = DB::connection('pgsql_concurrent');

    // "Transaction B" verrouille déjà la ligne facture (même mécanisme que RecordPayment::
    // handle()) et a déjà inséré un paiement de 70, sans valider.
    $second->beginTransaction();
    $second->select('select * from invoices where id = ? for update', [$invoice->id]);
    $now = now();
    $second->insert(
        'insert into payments (organization_id, customer_id, invoice_id, amount, currency, payment_method, paid_at, created_at) values (?, ?, ?, ?, ?, ?, ?, ?)',
        [$organization->id, $invoice->customer_id, $invoice->id, 70, 'EUR', 'cash', $now, $now]
    );

    try {
        DB::statement("SET lock_timeout = '500ms'");

        $wasBlocked = false;

        try {
            // "Transaction A" (ce test) tente d'enregistrer un paiement de 50 (valide contre le
            // solde de 100 lu AVANT que "Transaction B" ne détienne son verrou) pendant que
            // "Transaction B" détient le verrou sans avoir validé.
            app(RecordPayment::class)->handle($invoice, [
                'amount' => 50,
                'payment_method' => 'cash',
                'paid_at' => now()->toDateString(),
            ], $owner);
        } catch (QueryException $exception) {
            $wasBlocked = str_contains($exception->getMessage(), '55P03');
        }

        expect($wasBlocked)->toBeTrue('La seconde transaction aurait dû être bloquée par le verrou de la première.');

        // "Transaction B" valide : son paiement de 70 est désormais visible (solde réel : 30).
        $second->commit();

        DB::statement('SET lock_timeout = 0');

        // "Transaction A", désormais débloquée, retente son paiement de 50 : il dépasserait
        // désormais le solde réel (30) — rejeté sous verrou, jamais un simple dépassement silencieux.
        expect(fn () => app(RecordPayment::class)->handle($invoice, [
            'amount' => 50,
            'payment_method' => 'cash',
            'paid_at' => now()->toDateString(),
        ], $owner))->toThrow(PaymentExceedsBalanceException::class);

        expect($invoice->fresh()->balanceDue())->toBe('30.00');

        // Un montant correspondant au solde réel, en revanche, réussit et complète la facture.
        app(RecordPayment::class)->handle($invoice, [
            'amount' => 30,
            'payment_method' => 'cash',
            'paid_at' => now()->toDateString(),
        ], $owner);

        expect($invoice->fresh()->status->value)->toBe('paid');
    } finally {
        if ($second->transactionLevel() > 0) {
            $second->rollBack();
        }
    }
});
