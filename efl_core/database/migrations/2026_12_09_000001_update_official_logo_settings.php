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

        $now = now();
        $updates = [
            'site_logo' => '/images/logo-mark.png',
            'site_favicon' => '/favicon.ico',
        ];

        foreach ($updates as $key => $value) {
            $exists = DB::table('settings')->where('key', $key)->exists();
            if ($exists) {
                DB::table('settings')
                    ->where('key', $key)
                    ->whereIn('value', ['', '/favicon.svg', '/favicon.ico', '/images/logo.png'])
                    ->update(['value' => $value, 'updated_at' => $now]);
            } else {
                DB::table('settings')->insert([
                    'key' => $key,
                    'value' => $value,
                    'category' => 'system',
                    'type' => 'text',
                    'created_at' => $now,
                    'updated_at' => $now,
                ]);
            }
        }
    }

    public function down(): void
    {
        // Non-destructive
    }
};

