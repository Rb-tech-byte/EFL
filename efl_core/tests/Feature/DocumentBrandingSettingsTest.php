<?php

namespace Tests\Feature;

use App\Models\User;
use App\Support\DocumentBranding;
use Illuminate\Foundation\Testing\RefreshDatabase;
use Illuminate\Http\UploadedFile;
use Illuminate\Support\Facades\Storage;
use Tests\TestCase;

class DocumentBrandingSettingsTest extends TestCase
{
    use RefreshDatabase;

    public function test_admin_can_view_and_update_letterhead_stamp_and_signature(): void
    {
        Storage::fake('public');

        $admin = User::factory()->create(['role' => 'admin']);

        $this->actingAs($admin)
            ->get(route('admin.settings.documents'))
            ->assertOk();

        $letterhead = UploadedFile::fake()->image('letterhead.png', 900, 220);
        $stamp = UploadedFile::fake()->image('stamp.png', 320, 200);
        $signature = UploadedFile::fake()->image('signature.png', 300, 100);

        $response = $this->actingAs($admin)->post(route('admin.settings.documents.update'), [
            'official_letterhead_file' => $letterhead,
            'official_stamp_file' => $stamp,
            'official_signature_file' => $signature,
            'signatory_name' => 'Dr. Amina Kassim',
            'signatory_title' => 'Director of Global Admissions',
            'office_address' => 'P.O. Box 20833, Dar-es-salaam, Tanzania',
        ]);

        $response->assertRedirect();
        $response->assertSessionHasNoErrors();

        $saved = DocumentBranding::raw();
        $this->assertStringStartsWith('/storage/settings/documents/', $saved['official_letterhead']);
        $this->assertStringStartsWith('/storage/settings/documents/', $saved['official_stamp']);
        $this->assertStringStartsWith('/storage/settings/documents/', $saved['official_signature']);
        $this->assertSame('Dr. Amina Kassim', $saved['signatory_name']);
        $this->assertSame('Director of Global Admissions', $saved['signatory_title']);

        // Reset back to defaults and clear custom signature
        $resetResponse = $this->actingAs($admin)->post(route('admin.settings.documents.update'), [
            'reset_letterhead' => true,
            'reset_stamp' => true,
            'clear_signature' => true,
            'signatory_name' => 'Admissions Officer',
        ]);

        $resetResponse->assertRedirect();
        $resetSaved = DocumentBranding::raw();
        $this->assertSame(DocumentBranding::DEFAULT_LETTERHEAD, $resetSaved['official_letterhead']);
        $this->assertSame(DocumentBranding::DEFAULT_STAMP, $resetSaved['official_stamp']);
        $this->assertSame('', $resetSaved['official_signature']);
    }

    public function test_non_admin_cannot_access_document_branding_settings(): void
    {
        $student = User::factory()->create(['role' => 'student']);

        $this->actingAs($student)
            ->get(route('admin.settings.documents'))
            ->assertForbidden();

        $this->actingAs($student)
            ->post(route('admin.settings.documents.update'), [
                'signatory_name' => 'Unauthorized',
            ])
            ->assertForbidden();
    }
}

