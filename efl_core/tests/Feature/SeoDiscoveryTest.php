<?php

namespace Tests\Feature;

use Illuminate\Foundation\Testing\RefreshDatabase;
use Tests\TestCase;

class SeoDiscoveryTest extends TestCase
{
    use RefreshDatabase;

    public function test_sitemap_xml_returns_valid_xml_with_core_urls(): void
    {
        $response = $this->get('/sitemap.xml');

        $response->assertOk();
        $response->assertHeader('Content-Type', 'application/xml; charset=UTF-8');
        $response->assertSee('<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">', false);
        $response->assertSee('/universities', false);
        $response->assertSee('/scholarships', false);
    }

    public function test_llms_txt_and_llms_full_txt_return_markdown_discovery_context(): void
    {
        $llms = $this->get('/llms.txt');
        $llms->assertOk();
        $llms->assertHeader('Content-Type', 'text/markdown; charset=UTF-8');
        $llms->assertSee('Liberty Study Abroad Consultancy');
        $llms->assertSee('/sitemap.xml');

        $full = $this->get('/llms-full.txt');
        $full->assertOk();
        $full->assertHeader('Content-Type', 'text/markdown; charset=UTF-8');
        $full->assertSee('Full Institutional Knowledge Base');
    }

    public function test_homepage_contains_seo_meta_tags_and_json_ld_schemas(): void
    {
        $response = $this->get('/');

        $response->assertOk();
        $response->assertSee('name="description"', false);
        $response->assertSee('name="keywords"', false);
        $response->assertSee('rel="canonical"', false);
        $response->assertSee('application/ld+json', false);
        $response->assertSee('EducationalOrganization', false);
        $response->assertSee('SearchAction', false);
        $response->assertSee('FAQPage', false);
        $response->assertSee('llms.txt', false);
    }
}

