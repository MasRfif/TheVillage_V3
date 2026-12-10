<?php

use Illuminate\Database\Migrations\Migration;
use Illuminate\Database\Schema\Blueprint;
use Illuminate\Support\Facades\Schema;

return new class extends Migration
{
    public function up(): void
    {
        Schema::create('organizer_profiles', function (Blueprint $table) {
            $table->id();
            $table->foreignId('user_id')->unique()->constrained('users')->cascadeOnDelete();
            $table->string('nama_bank')->nullable();
            $table->string('no_rekening')->nullable();
            $table->string('nama_pemilik_rekening')->nullable();
            $table->string('status_profile')->default('PENDING');
            $table->timestamps();
        });

        Schema::create('event_organizers', function (Blueprint $table) {
            $table->id();
            $table->foreignId('user_id')->constrained('users')->cascadeOnDelete();
            $table->foreignId('event_id')->constrained('events')->cascadeOnDelete();
            $table->enum('role_event', [
                'PENYELENGGARA',
                'TICKET_ADMIN',
                'PAYMENT_ADMIN',
                'TRAFFIC_ADMIN',
                'CONTENT_ADMIN',
                'VIEWER',
            ])->default('PENYELENGGARA');
            $table->string('status_member')->default('PENDING');
            $table->timestamps();
            $table->unique(['user_id', 'event_id']);
        });
    }

    public function down(): void
    {
        Schema::dropIfExists('event_organizers');
        Schema::dropIfExists('organizer_profiles');
    }
};
