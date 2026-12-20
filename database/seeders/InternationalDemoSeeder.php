<?php

namespace Database\Seeders;

use App\Enums\OrganizationRole;
use App\Enums\SubscriptionPlan;
use App\Models\Appointment;
use App\Models\AppointmentAssignment;
use App\Models\Customer;
use App\Models\Organization;
use App\Models\OrganizationMember;
use App\Models\Service;
use App\Models\Subscription;
use App\Models\User;
use Illuminate\Database\Seeder;

/**
 * Comptes de test isolés pour vérifier pays/devises/dashboard réellement — un par marché cité
 * dans la mission (Bénin/XOF, France/EUR, Nigeria/NGN). Jamais appelé par `DatabaseSeeder`, jamais
 * en production. Identifiants fixes pour l'automatisation des captures :
 * demo-bj@serviceflow.app / demo-fr@serviceflow.app / demo-ng@serviceflow.app, mot de passe
 * `password`.
 */
class InternationalDemoSeeder extends Seeder
{
    public function run(): void
    {
        $this->makeMarket('BJ', 'Cotonou', 'Africa/Porto-Novo', 'XOF', 'ServiceFlow Benin Demo', 'demo-bj@serviceflow.app', SubscriptionPlan::Starter);
        $this->makeMarket('FR', 'Paris', 'Europe/Paris', 'EUR', 'ServiceFlow France Demo', 'demo-fr@serviceflow.app', SubscriptionPlan::Growth);
        $this->makeMarket('NG', 'Lagos', 'Africa/Lagos', 'NGN', 'ServiceFlow Nigeria Demo', 'demo-ng@serviceflow.app', SubscriptionPlan::Starter);

        $this->command?->info('3 comptes internationaux prêts — mot de passe "password" pour chacun.');
    }

    private function makeMarket(
        string $countryCode,
        string $city,
        string $timezone,
        string $currency,
        string $orgName,
        string $ownerEmail,
        SubscriptionPlan $plan,
    ): void {
        $organization = Organization::factory()->create([
            'name' => $orgName,
            'country_code' => $countryCode,
            'city' => $city,
            'timezone' => $timezone,
            'currency' => $currency,
        ]);

        $owner = User::factory()->create([
            'name' => 'Amina Diallo',
            'email' => $ownerEmail,
            'email_verified_at' => now(),
        ]);
        OrganizationMember::factory()->owner()->create([
            'organization_id' => $organization->id,
            'user_id' => $owner->id,
            'job_title' => 'Founder',
        ]);

        $employees = collect(['Kofi Mensah', 'Fatou Camara'])->map(function (string $name) use ($organization) {
            $user = User::factory()->create(['name' => $name, 'email_verified_at' => now()]);

            return OrganizationMember::factory()->create([
                'organization_id' => $organization->id,
                'user_id' => $user->id,
                'role' => OrganizationRole::Employee,
                'job_title' => 'Cleaning specialist',
            ]);
        });

        Subscription::factory()->active($plan)->create(['organization_id' => $organization->id]);

        $customers = Customer::factory()->count(4)->create(['organization_id' => $organization->id]);
        $service = Service::factory()->create(['organization_id' => $organization->id, 'name' => 'Standard home cleaning']);

        // Quelques interventions terminées cette semaine (graphique 7 jours) + aujourd'hui.
        for ($i = 0; $i < 6; $i++) {
            $start = now()->subDays($i)->setTime(9, 0);
            $appointment = Appointment::factory()->completed()->create([
                'organization_id' => $organization->id,
                'customer_id' => $customers->random()->id,
                'service_id' => $service->id,
                'scheduled_start_at' => $start,
                'scheduled_end_at' => (clone $start)->addHours(2),
                'started_at' => $start,
                'completed_at' => (clone $start)->addHours(2),
            ]);
            AppointmentAssignment::factory()->create([
                'organization_id' => $organization->id,
                'appointment_id' => $appointment->id,
                'organization_member_id' => $employees->random()->id,
            ]);
        }

        // Aujourd'hui : une confirmée (à venir) et une en cours.
        Appointment::factory()->confirmed()->create([
            'organization_id' => $organization->id,
            'customer_id' => $customers->random()->id,
            'service_id' => $service->id,
            'scheduled_start_at' => now()->setTime(15, 0),
            'scheduled_end_at' => now()->setTime(17, 0),
        ]);

        $inProgress = Appointment::factory()->inProgress()->create([
            'organization_id' => $organization->id,
            'customer_id' => $customers->random()->id,
            'service_id' => $service->id,
            'scheduled_start_at' => now()->subHour(),
            'scheduled_end_at' => now()->addHour(),
        ]);
        AppointmentAssignment::factory()->create([
            'organization_id' => $organization->id,
            'appointment_id' => $inProgress->id,
            'organization_member_id' => $employees->first()->id,
        ]);
    }
}
