<?php

namespace Tests\Feature;

use App\Mail\BrandedNotificationMail;
use App\Models\Application;
use App\Models\Message;
use App\Models\NotificationLog;
use App\Models\Program;
use App\Models\University;
use App\Models\User;
use Illuminate\Auth\Notifications\ResetPassword;
use Illuminate\Foundation\Testing\RefreshDatabase;
use Illuminate\Support\Facades\Mail;
use Illuminate\Support\Facades\Notification;
use Tests\TestCase;

class EmailNotificationsAndEventLogsTest extends TestCase
{
    use RefreshDatabase;

    public function test_registration_sends_lsa_branded_welcome_email_sms_and_portal_message(): void
    {
        Mail::fake();

        $admin = User::factory()->create(['role' => 'admin']);

        $response = $this->post('/register', [
            'name' => 'Amina Hassan',
            'email' => 'amina.hassan@example.com',
            'phone' => '+255712345678',
            'password' => 'Password123!',
            'password_confirmation' => 'Password123!',
        ]);

        $response->assertRedirect(route('dashboard', absolute: false));

        Mail::assertSent(BrandedNotificationMail::class, function (BrandedNotificationMail $mail) {
            return $mail->hasTo('amina.hassan@example.com')
                && str_contains($mail->subjectLine, 'Welcome')
                && $mail->badgeText === 'WELCOME TO LSA';
        });

        $this->assertDatabaseHas('notification_logs', [
            'channel' => 'email',
            'event_type' => 'welcome',
            'recipient' => 'amina.hassan@example.com',
        ]);

        $this->assertDatabaseHas('notification_logs', [
            'channel' => 'sms',
            'event_type' => 'welcome',
            'recipient' => '+255712345678',
        ]);

        $user = User::where('email', 'amina.hassan@example.com')->firstOrFail();
        $this->assertTrue(
            Message::where('recipient_id', $user->id)
                ->where('sender_id', $admin->id)
                ->where('subject', 'like', '%Welcome%')
                ->exists()
        );
    }

    public function test_forgot_password_renders_and_sends_lsa_branded_reset_link_and_logs_event(): void
    {
        Notification::fake();

        $user = User::factory()->create([
            'name' => 'Baraka Juma',
            'email' => 'baraka@example.com',
            'role' => 'student',
        ]);

        $this->get('/forgot-password')->assertStatus(200);

        $response = $this->post('/forgot-password', [
            'email' => $user->email,
        ]);

        $response->assertSessionHas('status');

        Notification::assertSentTo($user, ResetPassword::class, function (ResetPassword $notification) use ($user) {
            $mailable = $notification->toMail($user);

            return $mailable instanceof BrandedNotificationMail
                && $mailable->badgeText === 'PASSWORD RESET'
                && str_contains($mailable->subjectLine, 'Liberty Study Abroad');
        });

        $this->assertDatabaseHas('notification_logs', [
            'channel' => 'email',
            'event_type' => 'password_reset',
            'recipient' => 'baraka@example.com',
        ]);
    }

    public function test_admin_application_status_accepted_and_rejected_send_branded_notifications_and_logs(): void
    {
        Mail::fake();

        $admin = User::factory()->create(['role' => 'admin']);
        $student = User::factory()->create([
            'name' => 'Neema Paul',
            'email' => 'neema@example.com',
            'role' => 'student',
        ]);

        $university = University::create([
            'name' => 'Global Partner University',
            'slug' => 'global-partner-university',
            'country' => 'United Kingdom',
        ]);

        $program = Program::create([
            'university_id' => $university->id,
            'title' => 'BSc Computer Science',
            'slug' => 'bsc-computer-science',
            'level' => 'Bachelor',
            'is_active' => true,
        ]);

        $application = Application::create([
            'user_id' => $student->id,
            'program_id' => $program->id,
            'status' => 'submitted',
            'current_step' => 4,
            'data' => [
                'first_name' => 'Neema',
                'last_name' => 'Paul',
                'phone' => '+255744112233',
            ],
        ]);

        // 1. Accept application
        $this->actingAs($admin)
            ->put(route('admin.applications.update', $application->id), [
                'status' => 'accepted',
                'notes' => 'Excellent academic record. Offer letter attached in portal.',
            ])
            ->assertRedirect(route('admin.applications.show', $application->id));

        Mail::assertSent(BrandedNotificationMail::class, function (BrandedNotificationMail $mail) {
            return $mail->hasTo('neema@example.com')
                && $mail->badgeText === 'ADMISSION ACCEPTED'
                && $mail->badgeTone === 'green';
        });

        $this->assertDatabaseHas('notification_logs', [
            'channel' => 'email',
            'event_type' => 'application_accepted',
            'recipient' => 'neema@example.com',
        ]);

        $this->assertDatabaseHas('notification_logs', [
            'channel' => 'sms',
            'event_type' => 'application_accepted',
            'recipient' => '+255744112233',
        ]);

        // 2. Reject application
        $this->actingAs($admin)
            ->put(route('admin.applications.update', $application->id), [
                'status' => 'rejected',
                'notes' => 'Missing required foundation credits; alternative pathway suggested.',
            ])
            ->assertRedirect(route('admin.applications.show', $application->id));

        Mail::assertSent(BrandedNotificationMail::class, function (BrandedNotificationMail $mail) {
            return $mail->hasTo('neema@example.com')
                && $mail->badgeText === 'APPLICATION DECISION'
                && $mail->badgeTone === 'red';
        });

        $this->assertDatabaseHas('notification_logs', [
            'channel' => 'email',
            'event_type' => 'application_rejected',
            'recipient' => 'neema@example.com',
        ]);
    }

    public function test_admin_can_configure_email_send_live_test_resend_log_and_student_is_forbidden(): void
    {
        Mail::fake();

        $admin = User::factory()->create(['role' => 'admin']);
        $student = User::factory()->create(['role' => 'student']);

        // Non-admin blocked
        $this->actingAs($student)
            ->get(route('admin.settings.email'))
            ->assertForbidden();

        $this->actingAs($student)
            ->post(route('admin.settings.email.test'), ['test_email' => 'test@example.com'])
            ->assertForbidden();

        // Admin views email settings page
        $this->actingAs($admin)
            ->get(route('admin.settings.email'))
            ->assertStatus(200);

        // Admin saves SMTP & trigger toggles
        $this->actingAs($admin)
            ->post(route('admin.settings.email.update'), [
                'mail_driver' => 'smtp',
                'mail_host' => 'mail.libertystudyabroad.com',
                'mail_port' => 465,
                'mail_username' => 'info@libertystudyabroad.com',
                'mail_password' => 'secret-pass',
                'mail_encryption' => 'ssl',
                'mail_from_address' => 'info@libertystudyabroad.com',
                'mail_from_name' => 'Liberty Study Abroad Consultancy',
                'notify_welcome' => true,
                'notify_application_status' => true,
            ])
            ->assertRedirect();

        $this->assertDatabaseHas('settings', [
            'category' => 'email',
            'key' => 'mail_host',
            'value' => 'mail.libertystudyabroad.com',
        ]);

        // Admin sends live test email
        $this->actingAs($admin)
            ->post(route('admin.settings.email.test'), [
                'test_email' => 'verify@libertystudyabroad.com',
            ])
            ->assertRedirect()
            ->assertSessionHas('success');

        $log = NotificationLog::where('event_type', 'test_email')
            ->where('recipient', 'verify@libertystudyabroad.com')
            ->firstOrFail();

        // Admin resends logged email
        $this->actingAs($admin)
            ->post(route('admin.settings.email.logs.resend', $log->id))
            ->assertRedirect()
            ->assertSessionHas('success');

        $this->assertEquals(
            2,
            NotificationLog::where('event_type', 'test_email')
                ->where('recipient', 'verify@libertystudyabroad.com')
                ->count()
        );

        // Admin tests SMS settings page + test SMS
        $this->actingAs($admin)
            ->get(route('admin.settings.sms'))
            ->assertStatus(200);

        $this->actingAs($admin)
            ->post(route('admin.settings.sms.test'), [
                'test_phone' => '+255747003357',
                'test_message' => 'Test alert from LSA',
            ])
            ->assertRedirect()
            ->assertSessionHas('success');

        $this->assertDatabaseHas('notification_logs', [
            'channel' => 'sms',
            'event_type' => 'test_sms',
            'recipient' => '+255747003357',
        ]);
    }
}

