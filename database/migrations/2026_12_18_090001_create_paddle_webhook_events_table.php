<?php

use Illuminate\Database\Migrations\Migration;
use Illuminate\Database\Schema\Blueprint;
use Illuminate\Support\Facades\Schema;

return new class extends Migration
{
    /**
     * Mission Paddle : empêche le traitement multiple d'un même événement webhook (exigence
     * explicite « prévenir le traitement multiple d'un même événement ») — Paddle documente
     * explicitement qu'un même événement peut être livré plusieurs fois (retries réseau). L'ID
     * d'événement Paddle (`event_id` du payload, préfixe `evt_...`) est la seule clé d'unicité :
     * la signature prouve l'authenticité, pas l'absence de doublon.
     */
    public function up(): void
    {
        Schema::create('paddle_webhook_events', function (Blueprint $table) {
            $table->id();
            $table->string('paddle_event_id')->unique();
            $table->string('event_type');
            $table->timestampTz('processed_at');
            $table->timestamps();
        });
    }

    public function down(): void
    {
        Schema::dropIfExists('paddle_webhook_events');
    }
};
