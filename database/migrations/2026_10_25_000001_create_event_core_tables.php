<?php

use Illuminate\Database\Migrations\Migration;
use Illuminate\Database\Schema\Blueprint;
use Illuminate\Support\Facades\Schema;

return new class extends Migration
{
    public function up(): void
    {
        Schema::create('event_categories', function (Blueprint $table) {
            $table->id();
            $table->string('nama_category')->unique();
            $table->text('deskripsi_category')->nullable();
            $table->timestamps();
        });

        Schema::create('lokasi_pin', function (Blueprint $table) {
            $table->id();
            $table->string('nama_tempat');
            $table->decimal('latitude', 10, 7);
            $table->decimal('longitude', 10, 7);
            $table->text('alamat');
            $table->string('icon')->nullable();
            $table->string('map_popup_title')->nullable();
            $table->text('map_popup_desc')->nullable();
            $table->timestamps();
        });

        Schema::create('events', function (Blueprint $table) {
            $table->id();
            $table->foreignId('desa_id')->constrained('desa')->cascadeOnDelete();
            $table->foreignId('category_id')->constrained('event_categories')->cascadeOnDelete();
            $table->foreignId('lokasi_id')->nullable()->constrained('lokasi_pin')->nullOnDelete();
            $table->string('nama_event');
            $table->text('deskripsi');
            $table->dateTime('tanggal_mulai');
            $table->dateTime('tanggal_selesai');
            $table->enum('jenis_event', ['GRATIS', 'BERBAYAR'])->default('GRATIS');
            $table->enum('status_event', [
                'DRAFT',
                'PENDING',
                'APPROVED',
                'AUTO_APPROVED',
                'REJECTED',
                'PUBLISHED',
                'SELESAI',
            ])->default('DRAFT');
            $table->enum('visibility_type', ['PUBLIC', 'DESA_ONLY', 'RT_RW_ONLY'])->default('PUBLIC');
            $table->string('target_rt', 10)->nullable();
            $table->string('target_rw', 10)->nullable();
            $table->unsignedInteger('max_peserta');
            $table->timestamps();
        });

        Schema::create('event_images', function (Blueprint $table) {
            $table->id();
            $table->foreignId('event_id')->constrained('events')->cascadeOnDelete();
            $table->string('image_url');
            $table->timestamps();
        });
    }

    public function down(): void
    {
        Schema::dropIfExists('event_images');
        Schema::dropIfExists('events');
        Schema::dropIfExists('lokasi_pin');
        Schema::dropIfExists('event_categories');
    }
};
