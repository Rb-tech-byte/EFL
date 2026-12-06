<?php

use Illuminate\Database\Migrations\Migration;
use Illuminate\Support\Facades\DB;
use Illuminate\Support\Facades\Schema;

return new class extends Migration
{
    public function up(): void
    {
        if (!Schema::hasTable('settings')) {
            return;
        }

        $replacements = [
            'EducationForLiberty' => 'Liberty Study Abroad',
            'Education For Liberty' => 'Liberty Study Abroad',
            'Education for Liberty' => 'Liberty Study Abroad',
            'EDUCATIONFORLIBERTY' => 'LIBERTY STUDY ABROAD',
            'eductionforliberty.com' => 'libertystudyabroad.com',
            'educationforliberty.com' => 'libertystudyabroad.com',
            'efl-global.com' => 'libertystudyabroad.com',
        ];

        $rows = DB::table('settings')->whereNotNull('value')->get(['id', 'value']);

        foreach ($rows as $row) {
            $updated = str_replace(array_keys($replacements), array_values($replacements), $row->value);
            if ($updated !== $row->value) {
                DB::table('settings')->where('id', $row->id)->update(['value' => $updated]);
            }
        }
    }

    public function down(): void
    {
        // Data migration; no destructive rollback required.
    }
};

