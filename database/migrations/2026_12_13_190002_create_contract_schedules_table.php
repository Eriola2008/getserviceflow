<?php

use Illuminate\Database\Migrations\Migration;
use Illuminate\Database\Schema\Blueprint;
use Illuminate\Support\Facades\DB;
use Illuminate\Support\Facades\Schema;

return new class extends Migration
{
    /**
     * Run the migrations.
     *
     * 03_DATABASE_SCHEMA.md §5/§6.7. Pas de colonne `timezone` propre à la règle : le fuseau
     * appliqué est celui d'`organizations.timezone` (résolu à la génération, Phase 7).
     *
     * Pas de `deleted_at` : cette table est volontairement absente de la liste des tables à
     * historique propre (`03_DATABASE_SCHEMA.md` §1) — une règle de récurrence n'a aucune
     * existence indépendante de son contrat, qui porte seul l'historique (`deleted_at` sur
     * `contracts`).
     *
     * Une seule règle active par contrat (décision confirmée explicitement) : index unique
     * partiel `(contract_id) WHERE is_active` plutôt qu'une contrainte `UNIQUE` classique (qui
     * interdirait toute règle désactivée/historisée en plus de la règle active). Modifier la
     * récurrence édite la ligne active existante ; aucune ligne concurrente active ne peut exister.
     *
     * `recurrence_rule` (JSONB) : structure strictement validée au niveau applicatif
     * (`06_BUSINESS_LOGIC.md` §6.7) — une contrainte CHECK PostgreSQL ne peut pas exprimer une
     * validation conditionnelle selon la valeur de `frequency` de façon lisible/maintenable ;
     * cette validation revient au Form Request, pas à la migration.
     *
     * Bornage `start_date`/`end_date` par rapport à `contracts.start_date`/`end_date` : validation
     * inter-tables, impossible à exprimer via une contrainte CHECK PostgreSQL standard (limitée à
     * la ligne courante) — revient également au Form Request/Action (prochaine étape).
     *
     * FK composite vers `contracts` (03_DATABASE_SCHEMA.md §15, correction Phase 6) : `ON DELETE
     * CASCADE`, contrairement aux FK `RESTRICT` de `contracts` — une règle de récurrence n'a pas
     * d'existence autonome, à la différence du client ou du service référencés par un contrat.
     */
    public function up(): void
    {
        Schema::create('contract_schedules', function (Blueprint $table) {
            $table->id();
            $table->foreignId('organization_id')->constrained('organizations')->cascadeOnDelete();
            $table->foreignId('contract_id');
            $table->string('frequency');
            $table->jsonb('recurrence_rule');
            $table->date('start_date');
            $table->date('end_date')->nullable();
            $table->time('start_time');
            $table->boolean('is_active')->default(true);
            $table->timestamps();

            $table->index(['organization_id', 'contract_id']);

            $table->foreign(['organization_id', 'contract_id'])
                ->references(['organization_id', 'id'])
                ->on('contracts')
                ->cascadeOnDelete();
        });

        if (DB::connection()->getDriverName() === 'pgsql') {
            DB::statement("ALTER TABLE contract_schedules ADD CONSTRAINT contract_schedules_frequency_check CHECK (frequency IN ('once', 'daily', 'weekly', 'monthly'))");
            DB::statement('ALTER TABLE contract_schedules ADD CONSTRAINT contract_schedules_end_date_check CHECK (end_date IS NULL OR end_date >= start_date)');
            DB::statement('CREATE UNIQUE INDEX contract_schedules_one_active_per_contract ON contract_schedules (contract_id) WHERE is_active = true');
        } else {
            // SQLite (suite de tests par défaut) : même sémantique d'index partiel, syntaxe WHERE compatible.
            DB::statement('CREATE UNIQUE INDEX contract_schedules_one_active_per_contract ON contract_schedules (contract_id) WHERE is_active = 1');
        }
    }

    /**
     * Reverse the migrations.
     */
    public function down(): void
    {
        Schema::dropIfExists('contract_schedules');
    }
};
