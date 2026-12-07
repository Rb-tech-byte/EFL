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

        // Replace legacy EFL JPG logo with null so PublicLayout renders the crisp LSA vector logo
        DB::table('settings')
            ->where('key', 'site_logo')
            ->where('value', '/storage/settings/sFWGPrpFDOncup3nqICpxpnssyW56YdXaWQ127ic.jpg')
            ->update(['value' => null]);

        // Replace legacy EFL JPG favicon with the new LSA vector favicon
        DB::table('settings')
            ->where('key', 'site_favicon')
            ->where('value', '/storage/settings/223j9vSjr8me8eaCiqSc18l1t5Meu4d23GwRXNHt.jpg')
            ->update(['value' => '/favicon.svg']);

        // Ensure site_description is updated if still using the generic default
        DB::table('settings')
            ->where('key', 'site_description')
            ->where('value', 'Your gateway to quality education worldwide')
            ->update([
                'value' => 'Discover world-class universities, scholarships, simplified direct admissions, and expert student visa guidance with Liberty Study Abroad.',
            ]);
    }

    public function down(): void
    {
        // Non-destructive branding settings update.
    }
};

