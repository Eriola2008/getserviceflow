<?php

use Illuminate\Database\Migrations\Migration;
use Illuminate\Database\Schema\Blueprint;
use Illuminate\Support\Facades\Schema;

return new class extends Migration
{
    /**
     * Client-initiated job request (owner request, 2026-12-24): a customer asks for a new job on
     * a service visible to them, picking a desired date and leaving notes — never creates an
     * `appointments` row directly (a customer can never schedule themselves onto the calendar,
     * assign an employee, or set a price). The owner reviews it and either approves (which creates
     * the real `Appointment` via the existing `CreateAppointment` action, same as a manual job) or
     * declines it. `requested_appointment_id` is only ever set once approved.
     */
    public function up(): void
    {
        Schema::create('appointment_requests', function (Blueprint $table) {
            $table->id();
            $table->foreignId('organization_id')->constrained('organizations')->cascadeOnDelete();
            $table->foreignId('customer_id')->constrained('customers')->cascadeOnDelete();
            $table->foreignId('service_id')->constrained('services')->cascadeOnDelete();
            $table->timestamp('requested_start_at');
            $table->text('notes')->nullable();
            $table->string('status')->default('pending');
            $table->foreignId('appointment_id')->nullable()->constrained('appointments')->nullOnDelete();
            $table->timestamp('reviewed_at')->nullable();
            $table->timestamps();

            $table->index(['organization_id', 'status']);
        });
    }

    public function down(): void
    {
        Schema::dropIfExists('appointment_requests');
    }
};
