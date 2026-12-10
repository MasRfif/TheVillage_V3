<?php

use Illuminate\Database\Migrations\Migration;
use Illuminate\Database\Schema\Blueprint;
use Illuminate\Support\Facades\Schema;

return new class extends Migration
{
    public function up(): void
    {
        Schema::create('auto_validation_rules', function (Blueprint $table) {
            $table->id();
            $table->string('nama_rule');
            $table->boolean('kategori_aman')->default(false);
            $table->unsignedInteger('max_peserta');
            $table->boolean('wajib_lokasi_valid')->default(false);
            $table->string('status_rule')->default('AKTIF');
            $table->timestamps();
        });

        Schema::create('event_verifications', function (Blueprint $table) {
            $table->id();
            $table->foreignId('event_id')->constrained('events')->cascadeOnDelete();
            $table->foreignId('user_id')->nullable()->constrained('users')->nullOnDelete();
            $table->foreignId('rule_id')->nullable()->constrained('auto_validation_rules')->nullOnDelete();
            $table->string('status_verif')->default('PENDING');
            $table->string('tipe_verif')->default('MANUAL');
            $table->text('alasan')->nullable();
            $table->timestamp('verified_at')->nullable();
            $table->timestamps();
        });

        Schema::create('cctv', function (Blueprint $table) {
            $table->id();
            $table->foreignId('event_id')->constrained('events')->cascadeOnDelete();
            $table->text('url_stream');
            $table->string('lokasi_cctv');
            $table->timestamps();
        });

        Schema::create('statistik', function (Blueprint $table) {
            $table->id();
            $table->foreignId('event_id')->unique()->constrained('events')->cascadeOnDelete();
            $table->unsignedBigInteger('view_count')->default(0);
            $table->unsignedBigInteger('like_count')->default(0);
            $table->timestamps();
        });

        Schema::create('laporan_event', function (Blueprint $table) {
            $table->id();
            $table->foreignId('event_id')->unique()->constrained('events')->cascadeOnDelete();
            $table->unsignedInteger('jumlah_peserta')->default(0);
            $table->unsignedInteger('jumlah_tiket_terjual')->default(0);
            $table->decimal('total_pendapatan', 12, 2)->default(0);
            $table->text('catatan_laporan')->nullable();
            $table->timestamps();
        });
    }

    public function down(): void
    {
        Schema::dropIfExists('laporan_event');
        Schema::dropIfExists('statistik');
        Schema::dropIfExists('cctv');
        Schema::dropIfExists('event_verifications');
        Schema::dropIfExists('auto_validation_rules');
    }
};
