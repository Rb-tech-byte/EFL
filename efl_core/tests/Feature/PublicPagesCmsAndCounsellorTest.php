<?php

namespace Tests\Feature;

use App\Mail\BrandedNotificationMail;
use App\Models\Application;
use App\Models\Appointment;
use App\Models\NotificationLog;
use App\Models\SystemNotification;
use App\Models\University;
use App\Models\User;
use Illuminate\Foundation\Testing\RefreshDatabase;
use Illuminate\Support\Facades\Mail;
use Tests\TestCase;

class PublicPagesCmsAndCounsellorTest extends TestCase
{
    use RefreshDatabase;

    public function test_admin_can_manage_public_pages_cms_and_changes_render_live(): void
    {
        $admin = User::factory()->create(['role' => 'admin']);
        $student = User::factory()->create(['role' => 'student']);

        $this->actingAs($student)
            ->get(route('admin.settings.pages'))
            ->assertForbidden();

        $this->actingAs($admin)
            ->get(route('admin.settings.pages'))
            ->assertStatus(200);

        $this->actingAs($admin)
            ->post(route('admin.settings.pages.update', 'how-to-apply'), [
                'pageTitle' => 'Custom How to Apply Title',
                'badge' => 'Official LSA Roadmap',
                'heading' => 'Apply Smarter With',
                'accentHeading' => 'Liberty Counsellors',
                'subtitle' => 'Custom CMS subtitle for How to Apply.',
                'ctaBadge' => 'Free Review',
                'ctaTitle' => 'Custom Document Help Banner',
                'ctaSubtitle' => 'We guide every applicant step-by-step.',
                'ctaButtonLabel' => 'Book Now',
                'ctaButtonHref' => '/appointments',
                'highlights' => [
                    [
                        'title' => 'Step One Custom',
                        'description' => 'Pick your accredited university.',
                        'link' => '/universities',
                        'linkText' => 'Browse →',
                    ],
                ],
                'sections' => [],
            ])
            ->assertRedirect();

        $this->get('/process/how-to-apply')
            ->assertStatus(200)
            ->assertSee('Custom Document Help Banner')
            ->assertSee('Step One Custom');

        $this->actingAs($admin)
            ->post(route('admin.settings.pages.reset', 'how-to-apply'))
            ->assertRedirect();

        $this->get('/process/how-to-apply')
            ->assertStatus(200)
            ->assertSee('Need guidance with your documents?');
    }

    public function test_counsellor_can_add_and_preview_applications_but_cannot_edit_them(): void
    {
        Mail::fake();

        $counsellor = User::factory()->create(['name' => 'Asia Counsellor', 'role' => 'staff']);
        $student = User::factory()->create(['name' => 'Juma Student', 'role' => 'student']);

        $this->actingAs($counsellor)
            ->get(route('staff.applications'))
            ->assertStatus(200);

        $this->actingAs($counsellor)
            ->get(route('staff.applications.create'))
            ->assertStatus(200);

        $this->actingAs($counsellor)
            ->post(route('staff.applications.store'), [
                'student_mode' => 'existing',
                'user_id' => $student->id,
                'custom_course' => 'Data Science & AI',
                'entry_level' => 'Undergraduate',
                'intake_date' => 'Jan / Feb / April',
                'phone' => '+255774059981',
                'notes' => 'Submitted by Counsellor Asia',
            ])
            ->assertRedirect();

        $application = Application::where('user_id', $student->id)->latest()->firstOrFail();

        // Counsellor can preview/print the application
        $this->actingAs($counsellor)
            ->get(route('staff.applications.show', $application->id))
            ->assertStatus(200);

        // Counsellor CANNOT edit or update existing applications
        $this->actingAs($counsellor)
            ->get(route('admin.applications.edit', $application->id))
            ->assertForbidden();

        $this->actingAs($counsellor)
            ->put(route('admin.applications.update', $application->id), [
                'status' => 'accepted',
            ])
            ->assertForbidden();
    }

    public function test_counsellor_can_add_university_book_student_appointment_and_receives_notifications(): void
    {
        Mail::fake();

        $counsellor = User::factory()->create([
            'name' => 'Asia Counsellor',
            'email' => 'asia@libertystudyabroad.com',
            'role' => 'staff',
        ]);
        $student = User::factory()->create([
            'name' => 'Neema Applicant',
            'email' => 'neema.applicant@example.com',
            'role' => 'student',
        ]);

        // 1. Counsellor adds a new university
        $this->actingAs($counsellor)
            ->get(route('staff.universities.index'))
            ->assertStatus(200);

        $this->actingAs($counsellor)
            ->post(route('staff.universities.store'), [
                'name' => 'Counsellor Added University',
                'country' => 'Malaysia',
                'ranking' => 'Top 200 Asia',
            ])
            ->assertRedirect();

        $this->assertDatabaseHas('universities', [
            'name' => 'Counsellor Added University',
            'country' => 'Malaysia',
            'ranking' => 'Top 200 Asia',
        ]);

        // 2. Counsellor books an appointment on behalf of a student
        $this->actingAs($counsellor)
            ->get(route('staff.appointments'))
            ->assertStatus(200);

        $this->actingAs($counsellor)
            ->post(route('staff.appointments.store'), [
                'user_id' => $student->id,
                'consultant_id' => $counsellor->id,
                'date' => now()->addDays(3)->format('Y-m-d'),
                'time' => '10:30',
                'type' => 'virtual',
                'topic' => 'Visa & Offer Consultation',
                'communication_channel' => 'Zoom',
            ])
            ->assertRedirect();

        $this->assertDatabaseHas('appointments', [
            'user_id' => $student->id,
            'consultant_id' => $counsellor->id,
            'topic' => 'Visa & Offer Consultation',
        ]);

        // 3. When a student requests an appointment, Counsellor gets both bell notification & email alert
        $this->actingAs($student)
            ->post(route('student.appointments.store'), [
                'consultant_id' => $counsellor->id,
                'date' => now()->addDays(5)->format('Y-m-d'),
                'time' => '14:00',
                'type' => 'virtual',
                'notes' => 'Need scholarship advice',
            ])
            ->assertRedirect();

        $this->assertTrue(
            SystemNotification::where('user_id', $counsellor->id)
                ->where('type', 'appointment')
                ->exists()
        );

        Mail::assertSent(BrandedNotificationMail::class, function (BrandedNotificationMail $mail) {
            return $mail->hasTo('asia@libertystudyabroad.com')
                && $mail->badgeText === 'COUNSELLOR ALERT';
        });

        $this->assertDatabaseHas('notification_logs', [
            'channel' => 'email',
            'recipient' => 'asia@libertystudyabroad.com',
        ]);
    }
}

