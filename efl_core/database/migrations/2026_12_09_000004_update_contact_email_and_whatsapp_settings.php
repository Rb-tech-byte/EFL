<?php

use Illuminate\Database\Migrations\Migration;
use Illuminate\Support\Facades\DB;
use Illuminate\Support\Facades\Schema;

return new class extends Migration
{
    public function up(): void
    {
        if (! Schema::hasTable('settings')) {
            return;
        }

        // Update any legacy contact email or WhatsApp values stored in settings
        DB::table('settings')
            ->where('value', 'hello@libertystudyabroad.com')
            ->update(['value' => 'info@libertystudyabroad.com']);

        DB::table('settings')
            ->whereIn('value', ['+255 747 003 357', '+255747003357', '255747003357'])
            ->update(['value' => '+255 774 059 981']);

        // Ensure canonical contact_email & footer settings exist / reflect latest details
        foreach ([
            ['key' => 'contact_email', 'category' => 'system', 'value' => 'info@libertystudyabroad.com'],
            ['key' => 'footer_contact_email', 'category' => 'footer', 'value' => 'info@libertystudyabroad.com'],
            ['key' => 'footer_whatsapp_number', 'category' => 'footer', 'value' => '+255 774 059 981'],
        ] as $row) {
            $exists = DB::table('settings')->where('key', $row['key'])->exists();
            if ($exists) {
                DB::table('settings')->where('key', $row['key'])->update(['value' => $row['value']]);
            }
        }
    }

    public function down(): void
    {
        // Non-destructive data update
    }
};

