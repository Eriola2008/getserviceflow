<?php

namespace Database\Seeders;

use App\Enums\InvoiceStatus;
use App\Enums\OrganizationRole;
use App\Models\Appointment;
use App\Models\AppointmentAssignment;
use App\Models\AppointmentReport;
use App\Models\Checklist;
use App\Models\ChecklistItem;
use App\Models\Contract;
use App\Models\Customer;
use App\Models\Invoice;
use App\Models\Organization;
use App\Models\OrganizationInvitation;
use App\Models\OrganizationMember;
use App\Models\Payment;
use App\Models\Service;
use App\Models\User;
use Illuminate\Database\Seeder;

/**
 * Organisation de démonstration pour rafraîchir les captures d'écran réelles de la page
 * d'accueil (mission de finalisation, Partie 1) — jamais utilisée en production, jamais appelée
 * par `DatabaseSeeder`. Identifiants de connexion fixes pour l'automatisation des captures :
 * `demo@serviceflow.app` / `password`.
 */
class LandingDemoSeeder extends Seeder
{
    public function run(): void
    {
        $organization = Organization::factory()->create([
            'name' => 'ServiceFlow Demo',
            'country_code' => 'US',
            'city' => 'Austin',
            'timezone' => 'America/Chicago',
            'currency' => 'USD',
        ]);

        $owner = User::factory()->create([
            'name' => 'Alex Morgan',
            'email' => 'demo@serviceflow.app',
            'email_verified_at' => now(),
        ]);
        OrganizationMember::factory()->owner()->create([
            'organization_id' => $organization->id,
            'user_id' => $owner->id,
            'job_title' => 'Founder',
        ]);

        $employees = collect(['Jordan Lee', 'Riley Chen', 'Sam Patel'])->map(function (string $name) use ($organization) {
            $user = User::factory()->create(['name' => $name, 'email_verified_at' => now()]);

            return OrganizationMember::factory()->create([
                'organization_id' => $organization->id,
                'user_id' => $user->id,
                'role' => OrganizationRole::Employee,
                'job_title' => 'Cleaning specialist',
            ]);
        });

        OrganizationInvitation::factory()->create([
            'organization_id' => $organization->id,
            'email' => 'taylor.new@example.com',
            'role' => OrganizationRole::Employee,
        ]);

        $customers = Customer::factory()->count(8)->create(['organization_id' => $organization->id]);

        $services = collect([
            'Standard home cleaning',
            'Deep cleaning',
            'Move-out cleaning',
        ])->map(fn (string $name) => Service::factory()->create([
            'organization_id' => $organization->id,
            'name' => $name,
        ]));

        $contract = Contract::factory()->create([
            'organization_id' => $organization->id,
            'customer_id' => $customers->first()->id,
            'service_id' => $services->first()->id,
            'title' => 'Weekly office contract',
        ]);

        $checklist = Checklist::factory()->create([
            'organization_id' => $organization->id,
            'name' => 'Standard cleaning checklist',
        ]);
        $checklistItems = collect(['Vacuum all rooms', 'Clean kitchen surfaces', 'Sanitize bathrooms', 'Empty trash bins'])
            ->map(fn (string $label, int $index) => ChecklistItem::factory()->create([
                'organization_id' => $organization->id,
                'checklist_id' => $checklist->id,
                'label' => $label,
                'position' => $index,
            ]));

        $assignEmployee = fn () => $employees->random();

        // Interventions terminées, réparties sur le mois en cours, avec facture + paiement pour
        // la majorité (revenus du mois sur le tableau de bord) et quelques-unes volontairement
        // non facturées/non payées (compteur de factures impayées).
        for ($i = 0; $i < 10; $i++) {
            $customer = $customers->random();
            $service = $services->random();
            $start = now()->startOfMonth()->addDays($i * 2)->setTime(9, 0);

            $appointment = Appointment::factory()->completed()->create([
                'organization_id' => $organization->id,
                'customer_id' => $customer->id,
                'service_id' => $service->id,
                'title' => $service->name.' — '.$customer->name,
                'scheduled_start_at' => $start,
                'scheduled_end_at' => (clone $start)->addHours(2),
                'started_at' => (clone $start),
                'completed_at' => (clone $start)->addHours(2),
                'unit_price' => fake()->randomFloat(2, 80, 260),
            ]);

            AppointmentAssignment::factory()->create([
                'organization_id' => $organization->id,
                'appointment_id' => $appointment->id,
                'organization_member_id' => $assignEmployee()->id,
            ]);

            AppointmentReport::factory()->withChecklist(
                $checklistItems->map(fn (ChecklistItem $item) => ['id' => $item->id, 'label' => $item->label])->all(),
            )->create([
                'organization_id' => $organization->id,
                'appointment_id' => $appointment->id,
                'checklist_id' => $checklist->id,
                'submitted_by' => $assignEmployee()->user_id,
            ]);

            $invoice = Invoice::factory()->issued()->create([
                'organization_id' => $organization->id,
                'customer_id' => $customer->id,
                'appointment_id' => $appointment->id,
                'subtotal' => $appointment->unit_price,
                'tax_amount' => round($appointment->unit_price * 0.2, 2),
                'total_amount' => round($appointment->unit_price * 1.2, 2),
                'currency' => 'USD',
            ]);

            // 7 sur 10 payées ce mois-ci (revenus), 3 restent "issued" (impayées).
            if ($i < 7) {
                Payment::factory()->create([
                    'organization_id' => $organization->id,
                    'customer_id' => $customer->id,
                    'invoice_id' => $invoice->id,
                    'amount' => $invoice->total_amount,
                    'currency' => 'USD',
                    'paid_at' => now()->subDays(10 - $i),
                    'received_by' => $owner->id,
                ]);
                $invoice->update(['status' => InvoiceStatus::Paid]);
            }
        }

        // Quelques interventions à venir (calendrier) : confirmée aujourd'hui/demain, planifiée
        // la semaine prochaine, et une liée au contrat récurrent.
        Appointment::factory()->confirmed()->create([
            'organization_id' => $organization->id,
            'customer_id' => $customers[1]->id,
            'service_id' => $services[1]->id,
            'title' => $services[1]->name.' — '.$customers[1]->name,
            'scheduled_start_at' => now()->setTime(14, 0),
            'scheduled_end_at' => now()->setTime(16, 0),
        ]);

        Appointment::factory()->create([
            'organization_id' => $organization->id,
            'customer_id' => $customers[2]->id,
            'service_id' => $services[2]->id,
            'title' => $services[2]->name.' — '.$customers[2]->name,
            'scheduled_start_at' => now()->addDays(2)->setTime(10, 0),
            'scheduled_end_at' => now()->addDays(2)->setTime(13, 0),
        ]);

        Appointment::factory()->forContract($contract)->create([
            'title' => $contract->title,
            'scheduled_start_at' => now()->addDays(5)->setTime(9, 0),
            'scheduled_end_at' => now()->addDays(5)->setTime(11, 0),
        ]);

        Appointment::factory()->inProgress()->create([
            'organization_id' => $organization->id,
            'customer_id' => $customers[3]->id,
            'service_id' => $services[0]->id,
            'title' => $services[0]->name.' — '.$customers[3]->name,
            'scheduled_start_at' => now()->subHour(),
            'scheduled_end_at' => now()->addHour(),
        ]);

        $this->command?->info('Demo organization ready — log in as demo@serviceflow.app / password');
    }
}
