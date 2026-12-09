<?php

namespace Tests\Feature;

use App\Models\Application;
use App\Models\Enquiry;
use App\Models\User;
use Illuminate\Foundation\Testing\RefreshDatabase;
use Illuminate\Http\UploadedFile;
use Illuminate\Support\Facades\Storage;
use Tests\TestCase;

class CustomCourseAndDocumentUploadsTest extends TestCase
{
    use RefreshDatabase;

    public function test_enquiry_saves_custom_course_when_other_is_selected(): void
    {
        User::factory()->create(['role' => 'admin']);

        $response = $this->post('/enquire', [
            'full_name' => 'Amina Hassan',
            'nationality' => 'Tanzanian',
            'country_of_residence' => 'Tanzania',
            'email' => 'amina@example.com',
            'dial_code' => '+255',
            'phone' => '712345678',
            'entry_level' => 'Undergraduate / Bachelor',
            'course' => 'Other',
            'custom_course' => 'Biomedical Engineering',
            'intake_date' => 'September 2026',
            'source' => 'Google Search',
            'consent' => true,
        ]);

        $response->assertRedirect();
        $response->assertSessionHasNoErrors();

        $enquiry = Enquiry::where('email', 'amina@example.com')->first();
        $this->assertNotNull($enquiry);
        $this->assertSame('Biomedical Engineering', $enquiry->course);
    }

    public function test_enquiry_requires_custom_course_when_other_is_selected(): void
    {
        $response = $this->post('/enquire', [
            'full_name' => 'Amina Hassan',
            'nationality' => 'Tanzanian',
            'country_of_residence' => 'Tanzania',
            'email' => 'amina@example.com',
            'dial_code' => '+255',
            'phone' => '712345678',
            'entry_level' => 'Undergraduate / Bachelor',
            'course' => 'Other',
            'custom_course' => '',
            'intake_date' => 'September 2026',
            'consent' => true,
        ]);

        $response->assertSessionHasErrors('custom_course');
    }

    public function test_quick_apply_saves_custom_course(): void
    {
        $response = $this->post('/quick-apply', [
            'full_name' => 'Juma Mkwawa',
            'nationality' => 'Tanzanian',
            'country_of_residence' => 'Tanzania',
            'gender' => 'Male',
            'email' => 'juma@example.com',
            'dial_code' => '+255',
            'phone' => '744111222',
            'entry_level' => 'Postgraduate / Master',
            'course' => 'Other',
            'custom_course' => 'Aviation Management',
            'intake_date' => 'January 2027',
            'source' => 'Social Media',
            'consent' => true,
        ]);

        $response->assertRedirect();
        $response->assertSessionHasNoErrors();

        $app = Application::latest()->first();
        $this->assertNotNull($app);
        $this->assertSame('Aviation Management', $app->data['course'] ?? null);
    }

    public function test_register_with_other_custom_course_creates_draft_application_and_redirects_to_edit(): void
    {
        $response = $this->post('/register', [
            'name' => 'Neema Joseph',
            'email' => 'neema@example.com',
            'phone' => '+255700112233',
            'entry_level' => 'Undergraduate / Bachelor',
            'course' => 'Other',
            'custom_course' => 'Marine Biology',
            'password' => 'password123',
            'password_confirmation' => 'password123',
        ]);

        $this->assertAuthenticated();
        $app = Application::latest()->first();
        $this->assertNotNull($app);
        $this->assertSame('Marine Biology', $app->data['course'] ?? null);
        $response->assertRedirect(route('application.edit', $app->id, absolute: false));
    }

    public function test_student_can_upload_optional_passport_photo_and_multiple_additional_documents(): void
    {
        Storage::fake('public');

        $student = User::factory()->create(['role' => 'student']);
        $application = Application::create([
            'user_id' => $student->id,
            'program_id' => null,
            'status' => 'draft',
            'current_step' => 3,
            'data' => [
                'first_name' => 'Neema',
                'email' => $student->email,
            ],
        ]);

        $photo = UploadedFile::fake()->image('passport-photo.jpg', 350, 450);
        $doc1 = UploadedFile::fake()->create('recommendation.pdf', 120, 'application/pdf');
        $doc2 = UploadedFile::fake()->create('cv-resume.pdf', 95, 'application/pdf');

        $response = $this->actingAs($student)->patch(route('application.update', $application->id), [
            'current_step' => 3,
            'data' => [
                'passport_photo_file' => $photo,
                'additional_files' => [$doc1, $doc2],
                'additional_file_labels' => ['Recommendation Letter', 'CV / Resume'],
            ],
        ]);

        $response->assertRedirect();
        $response->assertSessionHasNoErrors();

        $application->refresh();
        $this->assertNotEmpty($application->data['passport_photo_path'] ?? null);
        $this->assertCount(2, $application->data['additional_documents'] ?? []);
        $this->assertSame('Recommendation Letter', $application->data['additional_documents'][0]['label']);
        $this->assertSame('CV / Resume', $application->data['additional_documents'][1]['label']);

        // Now remove one additional attachment and remove optional passport photo
        $firstDocId = $application->data['additional_documents'][0]['id'];
        $doc3 = UploadedFile::fake()->create('bank-statement.pdf', 80, 'application/pdf');

        $response2 = $this->actingAs($student)->patch(route('application.update', $application->id), [
            'current_step' => 3,
            'data' => [
                'remove_passport_photo' => true,
                'removed_additional_documents' => [$firstDocId],
                'additional_files' => [$doc3],
                'additional_file_labels' => ['Bank Statement'],
            ],
        ]);

        $response2->assertRedirect();
        $response2->assertSessionHasNoErrors();

        $application->refresh();
        $this->assertEmpty($application->data['passport_photo_path'] ?? '');
        $this->assertCount(2, $application->data['additional_documents'] ?? []);
        $labels = array_column($application->data['additional_documents'], 'label');
        $this->assertSame(['CV / Resume', 'Bank Statement'], $labels);
    }
}

