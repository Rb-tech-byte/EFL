<?php

use Illuminate\Database\Migrations\Migration;
use Illuminate\Support\Facades\DB;
use Illuminate\Support\Facades\Schema;

return new class extends Migration
{
    public function up(): void
    {
        if (!Schema::hasTable('applications')) {
            return;
        }

        $rows = DB::table('applications')->whereNotNull('data')->get(['id', 'data']);

        foreach ($rows as $row) {
            $decoded = json_decode($row->data, true);
            if (!is_array($decoded)) {
                continue;
            }

            $changed = false;
            foreach (['passport', 'transcript', 'english_test'] as $doc) {
                $pathKey = "{$doc}_path";
                $legacyKey = "{$doc}_file_path";
                if (empty($decoded[$pathKey]) && !empty($decoded[$legacyKey])) {
                    $decoded[$pathKey] = $decoded[$legacyKey];
                    $changed = true;
                }
            }

            if ($changed) {
                DB::table('applications')
                    ->where('id', $row->id)
                    ->update(['data' => json_encode($decoded)]);
            }
        }
    }

    public function down(): void
    {
        // Non-destructive normalization migration.
    }
};

