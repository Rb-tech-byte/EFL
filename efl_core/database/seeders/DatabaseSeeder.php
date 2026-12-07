<?php

namespace Database\Seeders;

use App\Models\User;
use Illuminate\Database\Console\Seeds\WithoutModelEvents;
use Illuminate\Database\Seeder;
use Illuminate\Support\Facades\Hash;

class DatabaseSeeder extends Seeder
{
    use WithoutModelEvents;

    /**
     * Idempotently seed core users, settings, navigation menus, events, and partner catalog data.
     */
    public function run(): void
    {
        // Core platform accounts (firstOrCreate ensures existing production passwords are never overwritten)
        User::firstOrCreate(
            ['email' => 'admin@libertystudyabroad.com'],
            [
                'name' => 'Super Admin',
                'password' => Hash::make(env('SEED_ADMIN_PASSWORD', 'ChangeMeAdmin!2026')),
                'role' => 'admin',
                'email_verified_at' => now(),
            ]
        );

        User::firstOrCreate(
            ['email' => 'staff@libertystudyabroad.com'],
            [
                'name' => 'Admissions Advisor',
                'password' => Hash::make(env('SEED_STAFF_PASSWORD', 'ChangeMeStaff!2026')),
                'role' => 'staff',
                'email_verified_at' => now(),
            ]
        );

        User::firstOrCreate(
            ['email' => 'student@libertystudyabroad.com'],
            [
                'name' => 'Demo Student',
                'password' => Hash::make(env('SEED_STUDENT_PASSWORD', 'ChangeMeStudent!2026')),
                'role' => 'student',
                'email_verified_at' => now(),
            ]
        );

        // Seed settings, mega-menu navigation, real university/program catalog, and public events
        $this->call([
            SettingsSeeder::class,
            MenuSeeder::class,
            CatalogDataSeeder::class,
            StudentEventsSeeder::class,
        ]);
    }
}
