<?php

namespace Tests\Feature;

use App\Models\Program;
use App\Models\Scholarship;
use App\Models\University;
use App\Models\User;
use Illuminate\Foundation\Testing\RefreshDatabase;
use Tests\TestCase;

class ScholarshipAndProgramFormEnhancementsTest extends TestCase
{
    use RefreshDatabase;

    public function test_admin_can_create_and_update_scholarship_with_manual_institution_and_multiple_study_levels(): void
    {
        $admin = User::factory()->create(['role' => 'admin']);

        // Create with non-university sponsor and multiple study levels
        $this->actingAs($admin)
            ->post(route('admin.scholarships.store'), [
                'title' => 'Chevening Leadership Grant',
                'university_id' => '__other__',
                'institution_name' => 'Chevening — UK Government',
                'study_levels' => ['Undergraduate', 'Postgraduate', 'PhD'],
                'funding_type' => 'Full Funded',
                'deadline' => '2026-11-05',
                'description' => '<p>Full tuition and living stipend.</p>',
            ])
            ->assertRedirect();

        $scholarship = Scholarship::where('title', 'Chevening Leadership Grant')->firstOrFail();
        $this->assertNull($scholarship->university_id);
        $this->assertSame('Chevening — UK Government', $scholarship->institution_name);
        $this->assertSame('Chevening — UK Government', $scholarship->institution_display);
        $this->assertSame('Undergraduate, Postgraduate, PhD', $scholarship->study_level);
        $this->assertSame(['Undergraduate', 'Postgraduate', 'PhD'], $scholarship->study_levels);

        // Public /scholarships filter matches any of the multi-selected study levels and sponsor search
        $this->get(route('scholarships', ['level' => 'Postgraduate', 'search' => 'Chevening']))
            ->assertStatus(200)
            ->assertSee('Chevening Leadership Grant');

        // Update to a partner university and different multi-select levels
        $uni = University::create([
            'name' => 'SEGi University',
            'slug' => 'segi-university-test',
            'country' => 'Malaysia',
        ]);

        $this->actingAs($admin)
            ->put(route('admin.scholarships.update', $scholarship->id), [
                'title' => 'SEGi Merit Award',
                'university_id' => $uni->id,
                'institution_name' => '',
                'study_levels' => ['Diploma', 'Undergraduate'],
                'funding_type' => 'Partial',
            ])
            ->assertRedirect();

        $scholarship->refresh();
        $this->assertSame($uni->id, $scholarship->university_id);
        $this->assertNull($scholarship->institution_name);
        $this->assertSame('SEGi University', $scholarship->institution_display);
        $this->assertSame('Diploma, Undergraduate', $scholarship->study_level);
    }

    public function test_scholarship_requires_either_partner_university_or_manual_institution(): void
    {
        $admin = User::factory()->create(['role' => 'admin']);

        $this->actingAs($admin)
            ->post(route('admin.scholarships.store'), [
                'title' => 'Missing Institution Scholarship',
                'university_id' => '',
                'institution_name' => '',
                'study_levels' => ['Undergraduate'],
            ])
            ->assertSessionHasErrors(['university_id', 'institution_name']);
    }

    public function test_admin_can_create_and_update_program_with_flexible_text_intake_dates(): void
    {
        $admin = User::factory()->create(['role' => 'admin']);
        $uni = University::create([
            'name' => 'Global Partner University',
            'slug' => 'global-partner-uni',
            'country' => 'United Kingdom',
        ]);

        $this->actingAs($admin)
            ->post(route('admin.programs.store'), [
                'university_id' => $uni->id,
                'title' => 'Bachelor of Software Engineering',
                'level' => 'Undergraduate',
                'duration' => '3 Years',
                'tuition_fee' => '$14,000 / year',
                'intake_date' => 'Jan / Feb / April',
                'is_active' => true,
            ])
            ->assertRedirect();

        $program = Program::where('title', 'Bachelor of Software Engineering')->firstOrFail();
        $this->assertSame('Jan / Feb / April', $program->intake_date);

        $this->actingAs($admin)
            ->put(route('admin.programs.update', $program->id), [
                'university_id' => $uni->id,
                'title' => 'Bachelor of Software Engineering',
                'level' => 'Undergraduate',
                'duration' => '3 Years',
                'tuition_fee' => '$14,000 / year',
                'intake_date' => 'February / May / September',
                'is_active' => true,
            ])
            ->assertRedirect();

        $program->refresh();
        $this->assertSame('February / May / September', $program->intake_date);
    }
}

