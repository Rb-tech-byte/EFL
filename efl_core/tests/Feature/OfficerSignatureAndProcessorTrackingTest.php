<?php

namespace Tests\Feature;

use App\Models\Application;
use App\Models\Program;
use App\Models\University;
use App\Models\User;
use Illuminate\Foundation\Testing\RefreshDatabase;
use Illuminate\Http\UploadedFile;
use Illuminate\Support\Facades\Storage;
use Tests\TestCase;

class OfficerSignatureAndProcessorTrackingTest extends TestCase
{
    use RefreshDatabase;

    private function samplePngBase64(): string
    {
        // Minimal valid 1x1 transparent PNG
        return 'data:image/png;base64,iVBORw0KGgoAAAANSUhEUgAAAAEAAAABCAQAAAC1HAwCAAAAC0lEQVR42mNkYAAAAAYAAjCB0C8AAAAASUVORK5CYII=';
    }

    public function test_counsellor_can_upload_draw_and_delete_personal_signature(): void
    {
        Storage::fake('public');

        $counsellor = User::factory()->create([
            'name' => 'Amina Counsellor',
            'role' => 'staff',
        ]);

        // 1. Upload signature image + custom designation
        $file = UploadedFile::fake()->image('amina-sig.png', 240, 80);

        $this->actingAs($counsellor)
            ->post(route('profile.signature.update'), [
                'signature_title' => 'Senior Admissions Counsellor',
                'signature_file' => $file,
            ])
            ->assertRedirect(route('profile.edit'));

        $counsellor->refresh();
        $this->assertNotNull($counsellor->signature_path);
        $this->assertSame('Senior Admissions Counsellor', $counsellor->signature_title);
        $this->assertStringStartsWith('/storage/signatures/', $counsellor->signature_path);
        Storage::disk('public')->assertExists(ltrim(str_replace('/storage/', '', $counsellor->signature_path), '/'));

        $oldRelPath = ltrim(str_replace('/storage/', '', $counsellor->signature_path), '/');

        // 2. Replace with drawn signature PNG canvas data
        $this->actingAs($counsellor)
            ->post(route('profile.signature.update'), [
                'signature_title' => 'Lead Study Abroad Counsellor',
                'signature_data' => $this->samplePngBase64(),
            ])
            ->assertRedirect(route('profile.edit'));

        $counsellor->refresh();
        $this->assertSame('Lead Study Abroad Counsellor', $counsellor->signature_title);
        $newRelPath = ltrim(str_replace('/storage/', '', (string) $counsellor->signature_path), '/');
        $this->assertNotSame($oldRelPath, $newRelPath);
        Storage::disk('public')->assertMissing($oldRelPath);
        Storage::disk('public')->assertExists($newRelPath);

        // 3. Remove signature
        $this->actingAs($counsellor)
            ->delete(route('profile.signature.destroy'))
            ->assertRedirect(route('profile.edit'));

        $counsellor->refresh();
        $this->assertNull($counsellor->signature_path);
        Storage::disk('public')->assertMissing($newRelPath);
    }

    public function test_student_cannot_upload_or_delete_officer_signature(): void
    {
        Storage::fake('public');

        $student = User::factory()->create(['role' => 'student']);

        $this->actingAs($student)
            ->post(route('profile.signature.update'), [
                'signature_data' => $this->samplePngBase64(),
            ])
            ->assertForbidden();

        $this->actingAs($student)
            ->delete(route('profile.signature.destroy'))
            ->assertForbidden();
    }

    public function test_admin_can_upload_signature_for_counsellor_in_users_management(): void
    {
        Storage::fake('public');

        $admin = User::factory()->create(['role' => 'admin']);
        $counsellor = User::factory()->create([
            'name' => 'John Counsellor',
            'role' => 'staff',
        ]);

        $file = UploadedFile::fake()->image('john-sig.png', 200, 70);

        $this->actingAs($admin)
            ->put(route('admin.users.update', $counsellor->id), [
                'name' => 'John Counsellor',
                'email' => $counsellor->email,
                'role' => 'staff',
                'signature_title' => 'Regional Admissions Counsellor',
                'signature_file' => $file,
            ])
            ->assertRedirect();

        $counsellor->refresh();
        $this->assertSame('Regional Admissions Counsellor', $counsellor->signature_title);
        $this->assertNotNull($counsellor->signature_path);
        Storage::disk('public')->assertExists(ltrim(str_replace('/storage/', '', $counsellor->signature_path), '/'));
    }

    public function test_application_tracks_counsellor_and_admin_processors_and_exposes_signatures(): void
    {
        Storage::fake('public');

        $counsellor = User::factory()->create([
            'name' => 'Sarah Counsellor',
            'role' => 'staff',
            'signature_path' => '/storage/signatures/sarah.png',
            'signature_title' => 'Senior Admissions Counsellor',
        ]);

        $admin = User::factory()->create([
            'name' => 'David Admin',
            'role' => 'admin',
            'signature_path' => '/storage/signatures/david.png',
            'signature_title' => 'Admissions Director',
        ]);

        $student = User::factory()->create([
            'name' => 'Grace Student',
            'role' => 'student',
        ]);

        $university = University::create([
            'name' => 'Liberty Partner University',
            'slug' => 'liberty-partner-university',
            'country' => 'United Kingdom',
        ]);

        $program = Program::create([
            'university_id' => $university->id,
            'title' => 'BSc Computer Science',
            'slug' => 'bsc-computer-science',
            'level' => 'Bachelor',
            'tuition_fee' => 15000,
            'duration' => '3 Years',
            'is_active' => true,
        ]);

        // 1. Counsellor submits application -> processed_by = Counsellor
        $this->actingAs($counsellor)
            ->post(route('staff.applications.store'), [
                'student_mode' => 'existing',
                'user_id' => $student->id,
                'program_id' => $program->id,
                'statement' => 'Excited to apply.',
            ])
            ->assertRedirect();

        $application = Application::latest()->firstOrFail();
        $this->assertSame($counsellor->id, $application->processed_by);
        $this->assertNotNull($application->processed_at);
        $this->assertCount(1, $application->data['processing_history'] ?? []);
        $this->assertSame('Sarah Counsellor', $application->data['processing_history'][0]['name']);

        // Counsellor preview page exposes Counsellor as processor with signature
        $this->actingAs($counsellor)
            ->get(route('staff.applications.show', $application->id))
            ->assertOk()
            ->assertInertia(fn ($page) => $page
                ->component('Staff/Applications/Show')
                ->where('application.processor.name', 'Sarah Counsellor')
                ->where('application.processor.signature_title', 'Senior Admissions Counsellor')
                ->where('application.processor.signature_url', '/storage/signatures/sarah.png')
            );

        // 2. Admin updates application status -> processed_by switches to Admin, audit trail keeps both
        $this->actingAs($admin)
            ->put(route('admin.applications.update', $application->id), [
                'status' => 'accepted',
                'notes' => 'All documents verified and accepted.',
            ])
            ->assertRedirect(route('admin.applications.show', $application->id));

        $application->refresh();
        $this->assertSame($admin->id, $application->processed_by);
        $this->assertCount(2, $application->data['processing_history'] ?? []);
        $this->assertSame('Sarah Counsellor', $application->data['processing_history'][0]['name']);
        $this->assertSame('David Admin', $application->data['processing_history'][1]['name']);

        // Admin show page exposes David Admin + signature
        $this->actingAs($admin)
            ->get(route('admin.applications.show', $application->id))
            ->assertOk()
            ->assertInertia(fn ($page) => $page
                ->component('Admin/Applications/Show')
                ->where('application.processor.name', 'David Admin')
                ->where('application.processor.signature_url', '/storage/signatures/david.png')
            );

        // Student applications page also receives the processing officer's name & signature
        $this->actingAs($student)
            ->get(route('student.applications'))
            ->assertOk()
            ->assertInertia(fn ($page) => $page
                ->component('Student/Applications')
                ->where('applications.0.processor.name', 'David Admin')
                ->where('applications.0.processor.signature_url', '/storage/signatures/david.png')
            );
    }
}

