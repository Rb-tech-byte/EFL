<?php

namespace Tests\Feature;

use App\Models\User;
use Illuminate\Foundation\Testing\RefreshDatabase;
use Tests\TestCase;

class SecurityAuditTest extends TestCase
{
    use RefreshDatabase;

    public function test_unauthenticated_appointment_cannot_take_over_admin_account(): void
    {
        $admin = User::factory()->create([
            'email' => 'admin@libertystudyabroad.com',
            'role' => 'admin',
        ]);

        $response = $this->post('/appointments', [
            'full_name' => 'Attacker',
            'email' => $admin->email,
            'phone' => '+255700000000',
            'date' => now()->addDay()->toDateString(),
            'time' => '10:00',
            'topic' => 'Admissions',
        ]);

        $response->assertSessionHasErrors('email');
        $this->assertGuest();
    }

    public function test_unauthenticated_appointment_does_not_auto_login_existing_student(): void
    {
        $student = User::factory()->create([
            'email' => 'student@libertystudyabroad.com',
            'role' => 'student',
        ]);

        $response = $this->post('/appointments', [
            'full_name' => 'Returning Student',
            'email' => $student->email,
            'phone' => '+255700000001',
            'date' => now()->addDay()->toDateString(),
            'time' => '11:00',
            'topic' => 'Visa Support',
        ]);

        $response->assertSessionHasNoErrors();
        $this->assertGuest();
    }
}

