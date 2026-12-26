<?php

use Illuminate\Database\Migrations\Migration;
use Illuminate\Database\Schema\Blueprint;
use Illuminate\Support\Facades\Schema;

/**
 * Messagerie directe type Messenger (demande du porteur du projet, 2026-12-26) — distincte des
 * deux systèmes de messages déjà existants et jamais fusionnée avec eux :
 * `AppointmentMessage`/`ClientMessagesCard` (fil client lié à UNE mission précise, jamais
 * initié librement) et `AppointmentInternalMessage` (notes d'équipe internes, jamais visibles du
 * client). Ici, le client choisit librement une personne (l'owner/manager de son organisation, ou
 * un employé avec qui il a déjà eu une mission) et discute avec elle, indépendamment de toute
 * mission précise.
 *
 * Une conversation est unique par paire (client, membre d'organisation) — jamais un "inbox"
 * partagé par toute l'équipe : chaque membre a son propre fil avec chaque client, exactement comme
 * des contacts Messenger distincts.
 */
return new class extends Migration
{
    public function up(): void
    {
        Schema::create('conversations', function (Blueprint $table) {
            $table->id();
            $table->foreignId('organization_id')->constrained('organizations')->cascadeOnDelete();
            $table->foreignId('customer_id')->constrained('customers')->cascadeOnDelete();
            $table->foreignId('organization_member_id')->constrained('organization_members')->cascadeOnDelete();
            // Horodatage de lecture par participant (jamais un accusé par message : inutile ici,
            // même simplification que les compteurs `navCounts` — un compte agrégé recalculé à la
            // demande, jamais stocké message par message).
            $table->timestamp('customer_last_read_at')->nullable();
            $table->timestamp('staff_last_read_at')->nullable();
            $table->timestamp('last_message_at')->nullable();
            $table->timestamps();

            $table->unique(['customer_id', 'organization_member_id']);
            $table->index(['organization_id', 'organization_member_id']);
        });

        Schema::create('conversation_messages', function (Blueprint $table) {
            $table->id();
            $table->foreignId('organization_id')->constrained('organizations')->cascadeOnDelete();
            $table->foreignId('conversation_id')->constrained('conversations')->cascadeOnDelete();
            // Jamais une relation polymorphe ici : seulement 2 types possibles, jamais davantage
            // (même décision que `AppointmentMessage.author_type`). `sender_name` dénormalisé pour
            // la même raison que partout ailleurs dans l'app — l'historique du fil ne doit jamais
            // changer de visage si l'expéditeur est renommé ou supprimé par la suite.
            $table->string('sender_type');
            $table->string('sender_name');
            $table->text('body');
            $table->timestamps();

            $table->index(['conversation_id', 'created_at']);
        });
    }

    public function down(): void
    {
        Schema::dropIfExists('conversation_messages');
        Schema::dropIfExists('conversations');
    }
};
