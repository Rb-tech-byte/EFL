<?php

use Illuminate\Database\Migrations\Migration;
use Illuminate\Database\Schema\Blueprint;
use Illuminate\Support\Facades\Schema;

return new class extends Migration
{
    public function up(): void
    {
        if (! Schema::hasTable('programs') || ! Schema::hasColumn('programs', 'intake_date')) {
            return;
        }

        Schema::table('programs', function (Blueprint $table) {
            $table->string('intake_date', 255)->nullable()->change();
        });
    }

    public function down(): void
    {
        // Keeping VARCHAR avoids data loss if free-text intake values exist
    }
};

