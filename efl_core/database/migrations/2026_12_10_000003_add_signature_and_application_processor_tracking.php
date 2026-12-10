<?php

use Illuminate\Database\Migrations\Migration;
use Illuminate\Database\Schema\Blueprint;
use Illuminate\Support\Facades\Schema;

return new class extends Migration
{
    public function up(): void
    {
        Schema::table('users', function (Blueprint $table) {
            if (! Schema::hasColumn('users', 'signature_path')) {
                $table->string('signature_path')->nullable()->after('role');
            }
            if (! Schema::hasColumn('users', 'signature_title')) {
                $table->string('signature_title')->nullable()->after('signature_path');
            }
        });

        Schema::table('applications', function (Blueprint $table) {
            if (! Schema::hasColumn('applications', 'processed_by')) {
                $table->foreignId('processed_by')
                    ->nullable()
                    ->after('current_step')
                    ->constrained('users')
                    ->nullOnDelete();
            }
            if (! Schema::hasColumn('applications', 'processed_at')) {
                $table->timestamp('processed_at')->nullable()->after('processed_by');
            }
        });
    }

    public function down(): void
    {
        Schema::table('applications', function (Blueprint $table) {
            if (Schema::hasColumn('applications', 'processed_by')) {
                $table->dropConstrainedForeignId('processed_by');
            }
            if (Schema::hasColumn('applications', 'processed_at')) {
                $table->dropColumn('processed_at');
            }
        });

        Schema::table('users', function (Blueprint $table) {
            $cols = [];
            if (Schema::hasColumn('users', 'signature_title')) {
                $cols[] = 'signature_title';
            }
            if (Schema::hasColumn('users', 'signature_path')) {
                $cols[] = 'signature_path';
            }
            if (! empty($cols)) {
                $table->dropColumn($cols);
            }
        });
    }
};

