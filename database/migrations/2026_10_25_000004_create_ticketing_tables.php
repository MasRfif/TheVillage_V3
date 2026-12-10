<?php

use Illuminate\Database\Migrations\Migration;
use Illuminate\Database\Schema\Blueprint;
use Illuminate\Support\Facades\Schema;

return new class extends Migration
{
    public function up(): void
    {
        Schema::create('kategori_tiket', function (Blueprint $table) {
            $table->id();
            $table->string('nama_kategori')->unique();
            $table->timestamps();
        });

        Schema::create('tiket', function (Blueprint $table) {
            $table->id();
            $table->foreignId('event_id')->constrained('events')->cascadeOnDelete();
            $table->foreignId('kategori_tiket_id')->constrained('kategori_tiket')->restrictOnDelete();
            $table->string('nama_tiket');
            $table->decimal('harga_tiket', 12, 2)->default(0);
            $table->string('jenis_tiket')->default('REGULER');
            $table->unsignedInteger('qty');
            $table->dateTime('tanggal_exp')->nullable();
            $table->timestamps();
        });

        Schema::create('produk_event', function (Blueprint $table) {
            $table->id();
            $table->foreignId('event_id')->constrained('events')->cascadeOnDelete();
            $table->string('nama_produk');
            $table->decimal('harga_produk', 12, 2);
            $table->unsignedInteger('stok')->default(0);
            $table->text('deskripsi')->nullable();
            $table->string('gambar_produk')->nullable();
            $table->timestamps();
        });

        Schema::create('transaksi', function (Blueprint $table) {
            $table->id();
            $table->foreignId('user_id')->constrained('users')->cascadeOnDelete();
            $table->dateTime('tanggal_transaksi');
            $table->string('status_pembayaran')->default('PENDING');
            $table->decimal('diskon', 12, 2)->default(0);
            $table->decimal('total_harga', 12, 2)->default(0);
            $table->boolean('is_paid')->default(false);
            $table->timestamps();
        });

        Schema::create('detail_transaksi', function (Blueprint $table) {
            $table->id();
            $table->foreignId('transaksi_id')->constrained('transaksi')->cascadeOnDelete();
            $table->foreignId('tiket_id')->nullable()->constrained('tiket')->nullOnDelete();
            $table->foreignId('produk_id')->nullable()->constrained('produk_event')->nullOnDelete();
            $table->unsignedInteger('jumlah');
            $table->decimal('subtotal', 12, 2);
            $table->timestamps();
        });

        Schema::create('tiket_user', function (Blueprint $table) {
            $table->id();
            $table->foreignId('user_id')->constrained('users')->cascadeOnDelete();
            $table->foreignId('tiket_id')->constrained('tiket')->cascadeOnDelete();
            $table->foreignId('transaksi_id')->constrained('transaksi')->cascadeOnDelete();
            $table->string('kode_tiket')->unique();
            $table->string('qr_code')->nullable();
            $table->string('status_tiket')->default('AKTIF');
            $table->timestamps();
        });

        Schema::create('payment_methods', function (Blueprint $table) {
            $table->id();
            $table->string('nama_metode')->unique();
            $table->string('tipe_metode');
            $table->string('status_metode')->default('AKTIF');
            $table->timestamps();
        });

        Schema::create('payments', function (Blueprint $table) {
            $table->id();
            $table->foreignId('transaksi_id')->constrained('transaksi')->cascadeOnDelete();
            $table->foreignId('payment_method_id')->nullable()->constrained('payment_methods')->nullOnDelete();
            $table->dateTime('tanggal_payment')->nullable();
            $table->decimal('jumlah_bayar', 12, 2);
            $table->string('status_payment')->default('PENDING');
            $table->string('bukti_bayar')->nullable();
            $table->string('kode_pembayaran')->unique();
            $table->timestamps();
        });

        Schema::create('dompet', function (Blueprint $table) {
            $table->id();
            $table->foreignId('user_id')->unique()->constrained('users')->cascadeOnDelete();
            $table->decimal('saldo', 12, 2)->default(0);
            $table->string('status_dompet')->default('AKTIF');
            $table->timestamps();
        });

        Schema::create('wallet_transactions', function (Blueprint $table) {
            $table->id();
            $table->foreignId('dompet_id')->constrained('dompet')->cascadeOnDelete();
            $table->foreignId('payment_id')->nullable()->constrained('payments')->nullOnDelete();
            $table->string('tipe_transaksi');
            $table->decimal('jumlah', 12, 2);
            $table->text('keterangan')->nullable();
            $table->timestamps();
        });
    }

    public function down(): void
    {
        Schema::dropIfExists('wallet_transactions');
        Schema::dropIfExists('dompet');
        Schema::dropIfExists('payments');
        Schema::dropIfExists('payment_methods');
        Schema::dropIfExists('tiket_user');
        Schema::dropIfExists('detail_transaksi');
        Schema::dropIfExists('transaksi');
        Schema::dropIfExists('produk_event');
        Schema::dropIfExists('tiket');
        Schema::dropIfExists('kategori_tiket');
    }
};
