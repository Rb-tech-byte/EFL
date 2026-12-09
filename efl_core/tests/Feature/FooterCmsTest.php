<?php

namespace Tests\Feature;

use App\Models\User;
use App\Support\FooterCms;
use Illuminate\Foundation\Testing\RefreshDatabase;
use Tests\TestCase;

class FooterCmsTest extends TestCase
{
    use RefreshDatabase;

    public function test_admin_can_view_and_update_footer_cms_settings(): void
    {
        $admin = User::factory()->create(['role' => 'admin']);

        $this->actingAs($admin)
            ->get(route('admin.settings.footer'))
            ->assertOk();

        $payload = FooterCms::defaults();
        $payload['brand_name'] = 'Liberty Global';
        $payload['whatsapp_number'] = '+255 700 123 456';
        $payload['platform_links'] = [
            ['label' => 'Top Universities', 'href' => '/universities'],
            ['label' => 'Blocked Script', 'href' => 'javascript:alert(1)'],
        ];

        $this->actingAs($admin)
            ->post(route('admin.settings.footer.update'), $payload)
            ->assertRedirect();

        $stored = FooterCms::all();
        $this->assertSame('Liberty Global', $stored['brand_name']);
        $this->assertSame('+255 700 123 456', $stored['whatsapp_number']);
        $this->assertSame('Top Universities', $stored['platform_links'][0]['label']);
        // Ensure javascript: URLs are neutralized
        $this->assertStringStartsWith('/', $stored['platform_links'][1]['href']);
    }

    public function test_non_admin_cannot_access_footer_cms_settings(): void
    {
        $student = User::factory()->create(['role' => 'student']);

        $this->actingAs($student)
            ->get(route('admin.settings.footer'))
            ->assertForbidden();
    }
}

