<?php

use Illuminate\Database\Migrations\Migration;
use Illuminate\Database\Schema\Blueprint;
use Illuminate\Support\Facades\Schema;

return new class extends Migration
{
    public function up(): void
    {
        Schema::table('appointments', function (Blueprint $table) {
            if (!Schema::hasColumn('appointments', 'topic')) {
                $table->string('topic')->nullable()->after('type');
            }
            if (!Schema::hasColumn('appointments', 'phone')) {
                $table->string('phone')->nullable()->after('topic');
            }
            if (!Schema::hasColumn('appointments', 'university_name')) {
                $table->string('university_name')->nullable()->after('phone');
            }
            if (!Schema::hasColumn('appointments', 'communication_channel')) {
                $table->string('communication_channel')->default('Zoom')->after('university_name');
            }
        });
    }

    public function down(): void
    {
        Schema::table('appointments', function (Blueprint $table) {
            $table->dropColumn(['topic', 'phone', 'university_name', 'communication_channel']);
        });
    }
};
