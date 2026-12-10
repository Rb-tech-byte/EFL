<?php

namespace App\Http\Controllers;

use App\Models\Book;
use App\Models\Event;
use App\Models\Post;
use App\Models\Program;
use App\Models\Scholarship;
use App\Models\University;
use Illuminate\Http\Response;
use Illuminate\Support\Facades\Schema;

class SeoController extends Controller
{
    /**
     * Dynamic XML Sitemap for Google, Bing, and AI Search Crawlers (/sitemap.xml).
     */
    public function sitemap(): Response
    {
        $baseUrl = rtrim(config('app.url', 'https://libertystudyabroad.com'), '/');
        $today = now()->toAtomString();

        $urls = [
            ['loc' => $baseUrl . '/', 'priority' => '1.0', 'changefreq' => 'daily', 'lastmod' => $today],
            ['loc' => $baseUrl . '/universities', 'priority' => '0.95', 'changefreq' => 'daily', 'lastmod' => $today],
            ['loc' => $baseUrl . '/programs', 'priority' => '0.95', 'changefreq' => 'daily', 'lastmod' => $today],
            ['loc' => $baseUrl . '/scholarships', 'priority' => '0.9', 'changefreq' => 'daily', 'lastmod' => $today],
            ['loc' => $baseUrl . '/appointments', 'priority' => '0.9', 'changefreq' => 'weekly', 'lastmod' => $today],
            ['loc' => $baseUrl . '/about/mission', 'priority' => '0.85', 'changefreq' => 'monthly', 'lastmod' => $today],
            ['loc' => $baseUrl . '/about/leadership', 'priority' => '0.75', 'changefreq' => 'monthly', 'lastmod' => $today],
            ['loc' => $baseUrl . '/about/careers', 'priority' => '0.7', 'changefreq' => 'monthly', 'lastmod' => $today],
            ['loc' => $baseUrl . '/partners', 'priority' => '0.8', 'changefreq' => 'monthly', 'lastmod' => $today],
            ['loc' => $baseUrl . '/process/how-to-apply', 'priority' => '0.85', 'changefreq' => 'monthly', 'lastmod' => $today],
            ['loc' => $baseUrl . '/process/requirements', 'priority' => '0.85', 'changefreq' => 'monthly', 'lastmod' => $today],
            ['loc' => $baseUrl . '/process/deadlines', 'priority' => '0.8', 'changefreq' => 'monthly', 'lastmod' => $today],
            ['loc' => $baseUrl . '/process/visa', 'priority' => '0.85', 'changefreq' => 'monthly', 'lastmod' => $today],
            ['loc' => $baseUrl . '/process/financing', 'priority' => '0.8', 'changefreq' => 'monthly', 'lastmod' => $today],
            ['loc' => $baseUrl . '/success-center', 'priority' => '0.8', 'changefreq' => 'monthly', 'lastmod' => $today],
            ['loc' => $baseUrl . '/housing', 'priority' => '0.75', 'changefreq' => 'monthly', 'lastmod' => $today],
            ['loc' => $baseUrl . '/cost-of-living', 'priority' => '0.75', 'changefreq' => 'monthly', 'lastmod' => $today],
            ['loc' => $baseUrl . '/safety', 'priority' => '0.75', 'changefreq' => 'monthly', 'lastmod' => $today],
            ['loc' => $baseUrl . '/ambassadors', 'priority' => '0.7', 'changefreq' => 'monthly', 'lastmod' => $today],
            ['loc' => $baseUrl . '/alumni', 'priority' => '0.7', 'changefreq' => 'monthly', 'lastmod' => $today],
            ['loc' => $baseUrl . '/faq', 'priority' => '0.85', 'changefreq' => 'weekly', 'lastmod' => $today],
            ['loc' => $baseUrl . '/blog', 'priority' => '0.85', 'changefreq' => 'weekly', 'lastmod' => $today],
            ['loc' => $baseUrl . '/events', 'priority' => '0.85', 'changefreq' => 'weekly', 'lastmod' => $today],
            ['loc' => $baseUrl . '/shop', 'priority' => '0.75', 'changefreq' => 'weekly', 'lastmod' => $today],
            ['loc' => $baseUrl . '/contact', 'priority' => '0.8', 'changefreq' => 'monthly', 'lastmod' => $today],
        ];

        try {
            if (Schema::hasTable('universities')) {
                foreach (University::select(['slug', 'updated_at'])->whereNotNull('slug')->get() as $uni) {
                    $urls[] = [
                        'loc' => $baseUrl . '/universities/' . $uni->slug,
                        'priority' => '0.9',
                        'changefreq' => 'weekly',
                        'lastmod' => optional($uni->updated_at)->toAtomString() ?? $today,
                    ];
                }
            }
            if (Schema::hasTable('programs')) {
                foreach (Program::select(['slug', 'updated_at'])->whereNotNull('slug')->get() as $program) {
                    $urls[] = [
                        'loc' => $baseUrl . '/programs/' . $program->slug,
                        'priority' => '0.85',
                        'changefreq' => 'weekly',
                        'lastmod' => optional($program->updated_at)->toAtomString() ?? $today,
                    ];
                }
            }
            if (Schema::hasTable('posts')) {
                foreach (Post::select(['slug', 'updated_at'])->whereNotNull('slug')->get() as $post) {
                    $urls[] = [
                        'loc' => $baseUrl . '/blog/' . $post->slug,
                        'priority' => '0.8',
                        'changefreq' => 'weekly',
                        'lastmod' => optional($post->updated_at)->toAtomString() ?? $today,
                    ];
                }
            }
            if (Schema::hasTable('events')) {
                foreach (Event::select(['slug', 'updated_at'])->whereNotNull('slug')->get() as $event) {
                    $urls[] = [
                        'loc' => $baseUrl . '/events/' . $event->slug,
                        'priority' => '0.75',
                        'changefreq' => 'weekly',
                        'lastmod' => optional($event->updated_at)->toAtomString() ?? $today,
                    ];
                }
            }
            if (Schema::hasTable('books')) {
                foreach (Book::select(['slug', 'updated_at'])->whereNotNull('slug')->where('status', 'published')->get() as $book) {
                    $urls[] = [
                        'loc' => $baseUrl . '/shop/' . $book->slug,
                        'priority' => '0.7',
                        'changefreq' => 'monthly',
                        'lastmod' => optional($book->updated_at)->toAtomString() ?? $today,
                    ];
                }
            }
        } catch (\Throwable $e) {
            // Keep static routes intact if DB unavailable
        }

        $xml = ['<?xml version="1.0" encoding="UTF-8"?>'];
        $xml[] = '<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">';
        foreach ($urls as $u) {
            $xml[] = '  <url>';
            $xml[] = '    <loc>' . htmlspecialchars($u['loc'], ENT_XML1 | ENT_QUOTES, 'UTF-8') . '</loc>';
            $xml[] = '    <lastmod>' . $u['lastmod'] . '</lastmod>';
            $xml[] = '    <changefreq>' . $u['changefreq'] . '</changefreq>';
            $xml[] = '    <priority>' . $u['priority'] . '</priority>';
            $xml[] = '  </url>';
        }
        $xml[] = '</urlset>';

        return response(implode("\n", $xml) . "\n", 200, [
            'Content-Type' => 'application/xml; charset=UTF-8',
            'Cache-Control' => 'public, max-age=3600',
        ]);
    }

    /**
     * Concise LLM Discovery File (/llms.txt) following llmstxt.org standard
     * for ChatGPT Search, Perplexity, Claude, and Google AI Overviews.
     */
    public function llmsTxt(): Response
    {
        $baseUrl = rtrim(config('app.url', 'https://libertystudyabroad.com'), '/');
        $uniCount = Schema::hasTable('universities') ? University::count() : 16;
        $progCount = Schema::hasTable('programs') ? Program::count() : 14;
        $countries = Schema::hasTable('universities')
            ? University::whereNotNull('country')->distinct()->pluck('country')->filter()->implode(', ')
            : 'United Kingdom, Malaysia, Turkey, India, Northern Cyprus, Mauritius, Germany';

        $lines = [
            '# Liberty Study Abroad Consultancy (LSA)',
            '',
            '> Dream • Plan • Study • Achieve — Direct international university admissions, scholarships, and student visa consultancy connecting students worldwide to accredited partner institutions.',
            '',
            '- Official Website: ' . $baseUrl,
            '- Admissions Email: info@libertystudyabroad.com',
            '- WhatsApp & Phone: +255 774 059 981',
            '- Partner Network: ' . $uniCount . '+ accredited universities and ' . $progCount . '+ degree programs across ' . $countries,
            '- Full Catalog for AI Indexing: ' . $baseUrl . '/llms-full.txt',
            '- XML Sitemap: ' . $baseUrl . '/sitemap.xml',
            '',
            '## Core Services & Discovery Pages',
            "- [Partner Universities Directory]({$baseUrl}/universities): Browse accredited universities by country, ranking, and type.",
            "- [Degree Programs Catalog]({$baseUrl}/programs): Undergraduate (BSc/BA/BEng), Postgraduate (MSc/MBA), Diploma, and PhD programs.",
            "- [Scholarships & Tuition Grants]({$baseUrl}/scholarships): Partial and fully funded scholarships for international applicants.",
            "- [Book a Free Consultation]({$baseUrl}/appointments): 1-on-1 admissions and visa counseling via Zoom, Google Meet, WhatsApp, or phone.",
            "- [How to Apply Roadmap]({$baseUrl}/process/how-to-apply): Step-by-step international university application guide.",
            "- [Student Visa & Immigration Support]({$baseUrl}/process/visa): CAS/I-20 preparation, financial proof checks, and mock embassy interviews.",
            "- [Admission Requirements]({$baseUrl}/process/requirements): Academic GPA, transcripts, and IELTS/TOEFL/MOI language criteria.",
            "- [Tuition & Financing Options]({$baseUrl}/process/financing): Installment plans, merit grants, and student funding guidance.",
            "- [Student Success Center]({$baseUrl}/success-center): Pre-departure orientation, accommodations, and career support.",
            "- [Help Center & FAQs]({$baseUrl}/faq): Answers on admissions, scholarships, housing, part-time work, and visas.",
            "- [About Our Mission]({$baseUrl}/about/mission): Transparency, direct admissions, and global education access.",
            "- [Contact Admissions]({$baseUrl}/contact): Direct inquiry form and global admissions desk.",
            '',
            '## Featured Partner Universities',
        ];

        try {
            if (Schema::hasTable('universities')) {
                foreach (University::orderByRaw("CASE WHEN ranking IS NULL OR ranking = '' THEN 1 ELSE 0 END ASC, ranking ASC")->take(16)->get() as $uni) {
                    $rank = $uni->ranking ? " (Ranking: {$uni->ranking})" : '';
                    $lines[] = "- [{$uni->name}]({$baseUrl}/universities/{$uni->slug}) — {$uni->country}{$rank}";
                }
            }
        } catch (\Throwable $e) {
            // Safe fallback
        }

        return response(implode("\n", $lines) . "\n", 200, [
            'Content-Type' => 'text/markdown; charset=UTF-8',
            'Cache-Control' => 'public, max-age=3600',
        ]);
    }

    /**
     * Expanded LLM Context File (/llms-full.txt) with full university, program,
     * scholarship, and event catalog for accurate AI search citations.
     */
    public function llmsFullTxt(): Response
    {
        $baseUrl = rtrim(config('app.url', 'https://libertystudyabroad.com'), '/');

        $lines = [
            '# Liberty Study Abroad Consultancy — Full Institutional Knowledge Base',
            '',
            'Official Domain: ' . $baseUrl,
            'Motto: Dream • Plan • Study • Achieve',
            'Contact: info@libertystudyabroad.com | +255 774 059 981',
            'Primary Specialty: International university admissions consultancy, merit & fully funded scholarships, student visa compliance (UKVI, Malaysia EMGS, Turkey, India, Europe, North America), and pre-departure student settlement.',
            '',
            '## Partner Universities',
        ];

        try {
            if (Schema::hasTable('universities')) {
                foreach (University::orderBy('name')->get() as $uni) {
                    $desc = trim(preg_replace('/\s+/', ' ', strip_tags((string) $uni->description)));
                    $lines[] = "### {$uni->name}";
                    $lines[] = "- URL: {$baseUrl}/universities/{$uni->slug}";
                    $lines[] = "- Country: {$uni->country}";
                    $lines[] = "- Institution Type: " . ($uni->university_type ?: 'Accredited University');
                    if ($uni->ranking) {
                        $lines[] = "- Ranking: {$uni->ranking}";
                    }
                    if ($desc !== '') {
                        $lines[] = '- Overview: ' . mb_substr($desc, 0, 320);
                    }
                    $lines[] = '';
                }
            }

            if (Schema::hasTable('programs')) {
                $lines[] = '## Degree Programs';
                foreach (Program::with('university')->orderBy('title')->get() as $p) {
                    $uni = $p->university?->name ?? 'Partner University';
                    $country = $p->university?->country ?? '';
                    $tuition = $p->tuition ? " | Tuition: {$p->tuition}" : '';
                    $lines[] = "- [{$p->title}]({$baseUrl}/programs/{$p->slug}) — {$p->level} at {$uni}" . ($country ? " ({$country})" : '') . $tuition;
                }
                $lines[] = '';
            }

            if (Schema::hasTable('scholarships')) {
                $lines[] = '## Active Scholarships & Grants';
                foreach (Scholarship::with('university')->where('is_active', true)->get() as $s) {
                    $uni = $s->institution_display ?: 'Partner Universities';
                    $lines[] = "- {$s->title} — {$uni} | Funding: " . ($s->funding_type ?: 'Merit / Tuition Grant') . " ({$baseUrl}/scholarships)";
                }
                $lines[] = '';
            }

            if (Schema::hasTable('events')) {
                $lines[] = '## Webinars & Admissions Events';
                foreach (Event::where('is_public', true)->latest()->take(10)->get() as $ev) {
                    $lines[] = "- [{$ev->title}]({$baseUrl}/events/{$ev->slug}) — {$ev->location}";
                }
                $lines[] = '';
            }
        } catch (\Throwable $e) {
            // Safe fallback
        }

        return response(implode("\n", $lines) . "\n", 200, [
            'Content-Type' => 'text/markdown; charset=UTF-8',
            'Cache-Control' => 'public, max-age=3600',
        ]);
    }
}

