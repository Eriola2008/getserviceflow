<?php

use Illuminate\Database\Migrations\Migration;
use Illuminate\Database\Schema\Blueprint;
use Illuminate\Support\Facades\Schema;

return new class extends Migration
{
    /**
     * Lightweight message thread between a customer and the organization about one specific job
     * (owner request, 2026-12-24: "Message the team" action on the job detail page). `author_type`
     * is a plain string ('customer'|'owner'), never a polymorphic relation to `users`/`customers`
     * — a message always belongs to exactly one specific job, and the author's own identity (name)
     * is denormalized into `author_name` at creation time since a membership/customer record can
     * later be renamed or removed without rewriting history.
     */
    public function up(): void
    {
        Schema::create('appointment_messages', function (Blueprint $table) {
            $table->id();
            $table->foreignId('organization_id')->constrained('organizations')->cascadeOnDelete();
            $table->foreignId('appointment_id')->constrained('appointments')->cascadeOnDelete();
            $table->string('author_type');
            $table->string('author_name');
            $table->text('body');
            $table->timestamps();

            $table->index(['appointment_id', 'created_at']);
        });
    }

    public function down(): void
    {
        Schema::dropIfExists('appointment_messages');
    }
};
