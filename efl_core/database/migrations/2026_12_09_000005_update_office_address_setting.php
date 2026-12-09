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

        DB::table('settings')
            ->where('key', 'footer_office_address')
            ->where('value', 'like', 'Knowledge City%')
            ->update(['value' => '196 Undali st, Upanga, Dar Es salaam']);
    }

    public function down(): void
    {
        // Non-destructive data update
    }
};

