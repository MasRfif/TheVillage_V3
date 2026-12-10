<?php

use Illuminate\Database\Migrations\Migration;
use Illuminate\Database\Schema\Blueprint;
use Illuminate\Support\Facades\Schema;

return new class extends Migration
{
    public function up(): void
    {
        Schema::table('event_organizers', function (Blueprint $table) {
            if (! Schema::hasColumn('event_organizers', 'invitation_token')) {
                $table->string('invitation_token', 64)->nullable()->unique()->after('status_member');
            }
            if (! Schema::hasColumn('event_organizers', 'invited_by')) {
                $table->foreignId('invited_by')->nullable()->after('invitation_token')->constrained('users')->nullOnDelete();
            }
            if (! Schema::hasColumn('event_organizers', 'invited_at')) {
                $table->timestamp('invited_at')->nullable()->after('invited_by');
            }
            if (! Schema::hasColumn('event_organizers', 'accepted_at')) {
                $table->timestamp('accepted_at')->nullable()->after('invited_at');
            }
        });
    }

    public function down(): void
    {
        Schema::table('event_organizers', function (Blueprint $table) {
            if (Schema::hasColumn('event_organizers', 'invited_by')) {
                $table->dropConstrainedForeignId('invited_by');
            }
            $columns = array_values(array_filter(
                ['invitation_token', 'invited_at', 'accepted_at'],
                fn (string $col) => Schema::hasColumn('event_organizers', $col),
            ));
            if ($columns !== []) {
                $table->dropColumn($columns);
            }
        });
    }
};
