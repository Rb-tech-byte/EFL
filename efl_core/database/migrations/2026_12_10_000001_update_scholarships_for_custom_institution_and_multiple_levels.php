<?php

use Illuminate\Database\Migrations\Migration;
use Illuminate\Database\Schema\Blueprint;
use Illuminate\Support\Facades\DB;
use Illuminate\Support\Facades\Schema;

return new class extends Migration
{
    public function up(): void
    {
        if (! Schema::hasTable('scholarships')) {
            return;
        }

        $driver = DB::getDriverName();

        if ($driver === 'mysql' || $driver === 'mariadb') {
            // Drop existing FK before altering university_id to nullable
            $fkName = DB::table('information_schema.KEY_COLUMN_USAGE')
                ->where('TABLE_SCHEMA', DB::getDatabaseName())
                ->where('TABLE_NAME', 'scholarships')
                ->where('COLUMN_NAME', 'university_id')
                ->whereNotNull('REFERENCED_TABLE_NAME')
                ->value('CONSTRAINT_NAME');

            if ($fkName) {
                DB::statement("ALTER TABLE `scholarships` DROP FOREIGN KEY `{$fkName}`");
            }

            Schema::table('scholarships', function (Blueprint $table) {
                $table->unsignedBigInteger('university_id')->nullable()->change();
                if (! Schema::hasColumn('scholarships', 'institution_name')) {
                    $table->string('institution_name', 255)->nullable()->after('university_id');
                }
                $table->string('study_level', 500)->nullable()->change();
                $table->foreign('university_id')->references('id')->on('universities')->nullOnDelete();
            });
        } else {
            Schema::table('scholarships', function (Blueprint $table) {
                $table->unsignedBigInteger('university_id')->nullable()->change();
                if (! Schema::hasColumn('scholarships', 'institution_name')) {
                    $table->string('institution_name', 255)->nullable()->after('university_id');
                }
                $table->string('study_level', 500)->nullable()->change();
            });
        }
    }

    public function down(): void
    {
        if (! Schema::hasTable('scholarships')) {
            return;
        }

        Schema::table('scholarships', function (Blueprint $table) {
            if (Schema::hasColumn('scholarships', 'institution_name')) {
                $table->dropColumn('institution_name');
            }
        });
    }
};

