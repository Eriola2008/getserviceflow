<?php

use Illuminate\Database\Migrations\Migration;
use Illuminate\Database\Schema\Blueprint;
use Illuminate\Support\Facades\Schema;

return new class extends Migration
{
    /**
     * Table Laravel standard (`Illuminate\Notifications\DatabaseNotification`) : permet au canal
     * `database` d'une notification de s'afficher dans le site (cloche de notifications), en plus
     * ou à la place du canal `mail` — jamais une duplication de la logique métier, chaque
     * notification choisit simplement ses canaux via `via()`.
     */
    public function up(): void
    {
        Schema::create('notifications', function (Blueprint $table) {
            $table->uuid('id')->primary();
            $table->string('type');
            $table->morphs('notifiable');
            $table->text('data');
            $table->timestamp('read_at')->nullable();
            $table->timestamps();
        });
    }

    /**
     * Reverse the migrations.
     */
    public function down(): void
    {
        Schema::dropIfExists('notifications');
    }
};
