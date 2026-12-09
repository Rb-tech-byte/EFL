<?php

namespace App\Support;

use App\Models\Event;
use App\Models\Post;
use App\Models\Program;
use App\Models\Setting;
use App\Models\University;
use Illuminate\Http\Request;
use Illuminate\Support\Facades\Schema;
use Illuminate\Support\Str;

class SeoMeta
{
    public const BRAND_NAME = 'Liberty Study Abroad Consultancy';
    public const SHORT_NAME = 'Liberty Study Abroad';
    public const MOTTO = 'Dream, Plan, Study, Achieve';
    public const DEFAULT_DESCRIPTION = 'Liberty Study Abroad Consultancy (LSA) — Direct international university admissions, fully funded scholarships, student visa coaching, and global education guidance for the UK, Malaysia, Turkey, India, Cyprus, Mauritius, Europe, and USA.';
    public const DEFAULT_KEYWORDS = 'Liberty Study Abroad, Liberty Study Abroad Consultancy, study abroad consultancy, international university admissions, study abroad scholarships, fully funded scholarships, student visa assistance, study in UK, study in Malaysia, study in Turkey, study in India, study in Northern Cyprus, study in Mauritius, global education agency, direct university application, undergraduate degrees abroad, masters abroad, PhD abroad, Dream Plan Study Achieve';

    /**
     * Resolve full SEO metadata + JSON-LD structured data for the active request.
     *
     * @return array<string, mixed>
     */
    public static function forRequest(Request $request): array
    {
        $siteName = self::SHORT_NAME;
        $siteDescription = self::DEFAULT_DESCRIPTION;
        $customFavicon = null;

        try {
            if (Schema::hasTable('settings')) {
                $sysSettings = Setting::where('category', 'system')->pluck('value', 'key');
                $siteName = $sysSettings['site_name'] ?? $siteName;
                if (!empty($sysSettings['site_description']) && strlen($sysSettings['site_description']) > 60) {
                    $siteDescription = $sysSettings['site_description'];
                }
                $customFavicon = $sysSettings['site_favicon'] ?? null;
            }
        } catch (\Throwable $e) {
            // Safe fallback when DB is unavailable
        }

        $basePath = rtrim($request->getBasePath(), '/');
        $siteUrl = rtrim(config('app.url', 'https://libertystudyabroad.com'), '/');
        $path = '/' . ltrim($request->path(), '/');
        if ($path === '//') {
            $path = '/';
        }

        $canonical = $path === '/' ? $siteUrl . '/' : $siteUrl . $path;
        $ogImage = $siteUrl . '/icons/og-image.png';
        $logoUrl = $siteUrl . '/images/logo.png';

        $title = $siteName . ' — Global University Admissions, Scholarships & Student Visa Consultancy';
        $description = $siteDescription;
        $keywords = self::DEFAULT_KEYWORDS;
        $ogType = 'website';
        $robots = 'index, follow, max-image-preview:large, max-snippet:-1, max-video-preview:-1';

        // Noindex private dashboards, auth, and transactional pages
        if (preg_match('#^/(admin|staff|student|author|dashboard|profile|messages|cart|checkout|apply|application|library|wishlist|login|register|forgot-password|reset-password|verify-email|confirm-password)(/|$)#i', $path)) {
            $robots = 'noindex, nofollow';
        }

        $schemas = [
            self::organizationSchema($siteUrl, $logoUrl),
            self::websiteSchema($siteUrl),
        ];

        $routeSpecific = self::resolveRouteSpecific($path, $siteName, $siteUrl, $ogImage);
        if ($routeSpecific) {
            $title = $routeSpecific['title'] ?? $title;
            $description = $routeSpecific['description'] ?? $description;
            $keywords = $routeSpecific['keywords'] ?? $keywords;
            $ogType = $routeSpecific['ogType'] ?? $ogType;
            $ogImage = $routeSpecific['ogImage'] ?? $ogImage;
            if (!empty($routeSpecific['schemas'])) {
                $schemas = array_merge($schemas, $routeSpecific['schemas']);
            }
        }

        if ($path === '/' || $path === '/faq') {
            $schemas[] = self::faqSchema();
        }

        if ($path !== '/' && $robots !== 'noindex, nofollow') {
            $schemas[] = self::breadcrumbSchema($siteUrl, $path, $title);
        }

        return [
            'siteName' => $siteName,
            'title' => $title,
            'description' => Str::limit(trim(strip_tags($description)), 165, '...'),
            'keywords' => $keywords,
            'canonical' => $canonical,
            'robots' => $robots,
            'ogType' => $ogType,
            'ogImage' => $ogImage,
            'siteUrl' => $siteUrl,
            'basePath' => $basePath,
            'customFavicon' => $customFavicon,
            'schemas' => $schemas,
        ];
    }

    /**
     * @return array<string, mixed>|null
     */
    private static function resolveRouteSpecific(string $path, string $siteName, string $siteUrl, string $defaultOgImage): ?array
    {
        $staticMap = [
            '/universities' => [
                'title' => "Top Accredited Partner Universities Abroad | {$siteName}",
                'description' => 'Explore accredited partner universities across the UK, Malaysia, Turkey, India, Northern Cyprus, Mauritius, and Europe. Compare rankings, tuition, and direct admission options.',
                'keywords' => 'partner universities abroad, top ranked international universities, study in UK universities, study in Malaysia universities, study in Turkey universities, direct university admission',
            ],
            '/programs' => [
                'title' => "International Degree Programs — Bachelors, Masters & PhD | {$siteName}",
                'description' => 'Browse accredited undergraduate, postgraduate, MBA, engineering, IT, medicine, and PhD degree programs worldwide with direct admission support.',
                'keywords' => 'international degree programs, study bachelors abroad, masters degrees abroad, computer science degree abroad, engineering degree abroad, MBA abroad',
            ],
            '/scholarships' => [
                'title' => "International Study Abroad Scholarships & Tuition Grants | {$siteName}",
                'description' => 'Discover partial and fully funded scholarships, merit tuition waivers, and financial aid for international undergraduate and postgraduate students.',
                'keywords' => 'study abroad scholarships, fully funded scholarships for international students, university tuition grants, merit scholarships abroad, financial aid study abroad',
            ],
            '/appointments' => [
                'title' => "Book a Free Study Abroad Consultation | {$siteName}",
                'description' => 'Schedule a free 1-on-1 counseling session with certified international education advisors for university selection, scholarship strategy, and student visa guidance.',
                'keywords' => 'free study abroad consultation, education counselor booking, international admissions advisor, student visa consultation',
            ],
            '/about/mission' => [
                'title' => "Our Mission & Global Impact | {$siteName}",
                'description' => 'Dream, Plan, Study, Achieve — Learn how Liberty Study Abroad Consultancy empowers students with transparent admissions, scholarships, and visa support.',
            ],
            '/process/how-to-apply' => [
                'title' => "How to Apply to Universities Abroad Step-by-Step | {$siteName}",
                'description' => 'Follow our clear 4-step international admissions roadmap from program shortlisting and document verification to offer letter and student visa approval.',
            ],
            '/process/visa' => [
                'title' => "Student Visa & Immigration Guidance | {$siteName}",
                'description' => 'Complete student visa support including CAS/I-20 preparation, financial proof checks, embassy application filing, and mock visa interviews.',
            ],
            '/process/requirements' => [
                'title' => "International University Admission Requirements | {$siteName}",
                'description' => 'Check entry requirements, GPA guidelines, transcripts, passport checklists, and IELTS/TOEFL/MOI language criteria for studying abroad.',
            ],
            '/faq' => [
                'title' => "Study Abroad FAQs & Help Center | {$siteName}",
                'description' => 'Answers to frequently asked questions about applying to universities abroad, scholarships, tuition installments, accommodation, and student visas.',
            ],
            '/blog' => [
                'title' => "Study Abroad Guides, News & Student Stories | {$siteName}",
                'description' => 'Read expert study abroad guides, visa tips, scholarship announcements, and real international student success stories.',
            ],
            '/events' => [
                'title' => "Live Admissions Webinars & University Events | {$siteName}",
                'description' => 'Join live admissions masterclasses, virtual campus tours, scholarship essay workshops, and Q&A sessions with international university representatives.',
            ],
            '/contact' => [
                'title' => "Contact Liberty Study Abroad Admissions Team | {$siteName}",
                'description' => 'Reach Liberty Study Abroad Consultancy via email (info@libertystudyabroad.com), WhatsApp (+255 774 059 981), or inquiry form for fast admissions and visa assistance.',
            ],
        ];

        if (isset($staticMap[$path])) {
            return $staticMap[$path];
        }

        try {
            if (preg_match('#^/universities/([^/]+)$#', $path, $m) && Schema::hasTable('universities')) {
                $uni = University::where('slug', $m[1])->first();
                if ($uni) {
                    $desc = strip_tags((string) ($uni->description ?: "Apply directly to {$uni->name} in {$uni->country} through Liberty Study Abroad Consultancy. Compare degree programs, tuition fees, scholarships, and intake deadlines."));
                    $img = ($uni->hero_image && str_starts_with($uni->hero_image, 'http')) ? $uni->hero_image : $defaultOgImage;
                    return [
                        'title' => "{$uni->name} ({$uni->country}) — Admissions, Programs & Tuition | {$siteName}",
                        'description' => $desc,
                        'keywords' => "{$uni->name}, study at {$uni->name}, {$uni->name} admissions, study in {$uni->country}, {$uni->name} tuition fees, {$uni->name} scholarships, Liberty Study Abroad",
                        'ogImage' => $img,
                        'schemas' => [[
                            '@context' => 'https://schema.org',
                            '@type' => 'CollegeOrUniversity',
                            'name' => $uni->name,
                            'url' => $siteUrl . '/universities/' . $uni->slug,
                            'description' => Str::limit($desc, 300),
                            'address' => [
                                '@type' => 'PostalAddress',
                                'addressCountry' => $uni->country,
                            ],
                        ]],
                    ];
                }
            }

            if (preg_match('#^/programs/([^/]+)$#', $path, $m) && Schema::hasTable('programs')) {
                $program = Program::with('university')->where('slug', $m[1])->first();
                if ($program) {
                    $uniName = $program->university?->name ?? 'Partner University';
                    $country = $program->university?->country ?? 'Abroad';
                    $desc = strip_tags((string) ($program->description ?: "Study {$program->title} ({$program->level}) at {$uniName} in {$country}. Apply directly with Liberty Study Abroad Consultancy."));
                    return [
                        'title' => "{$program->title} at {$uniName} | {$siteName}",
                        'description' => $desc,
                        'keywords' => "{$program->title}, {$uniName}, {$program->level} degree {$country}, study {$program->title} abroad, Liberty Study Abroad",
                        'schemas' => [[
                            '@context' => 'https://schema.org',
                            '@type' => 'Course',
                            'name' => $program->title,
                            'description' => Str::limit($desc, 300),
                            'educationalLevel' => $program->level,
                            'provider' => [
                                '@type' => 'CollegeOrUniversity',
                                'name' => $uniName,
                            ],
                        ]],
                    ];
                }
            }

            if (preg_match('#^/blog/([^/]+)$#', $path, $m) && Schema::hasTable('posts')) {
                $post = Post::where('slug', $m[1])->first();
                if ($post) {
                    $desc = strip_tags((string) $post->content);
                    return [
                        'title' => "{$post->title} | {$siteName}",
                        'description' => $desc,
                        'ogType' => 'article',
                        'schemas' => [[
                            '@context' => 'https://schema.org',
                            '@type' => 'Article',
                            'headline' => $post->title,
                            'description' => Str::limit($desc, 220),
                            'datePublished' => optional($post->created_at)->toIso8601String(),
                            'dateModified' => optional($post->updated_at)->toIso8601String(),
                            'publisher' => [
                                '@type' => 'Organization',
                                'name' => self::BRAND_NAME,
                                'logo' => [
                                    '@type' => 'ImageObject',
                                    'url' => $siteUrl . '/images/logo.png',
                                ],
                            ],
                        ]],
                    ];
                }
            }

            if (preg_match('#^/events/([^/]+)$#', $path, $m) && Schema::hasTable('events')) {
                $event = Event::where('slug', $m[1])->first();
                if ($event) {
                    return [
                        'title' => "{$event->title} | {$siteName}",
                        'description' => strip_tags((string) $event->description),
                        'schemas' => [[
                            '@context' => 'https://schema.org',
                            '@type' => 'Event',
                            'name' => $event->title,
                            'description' => Str::limit(strip_tags((string) $event->description), 260),
                            'startDate' => optional($event->start_time)->toIso8601String(),
                            'endDate' => optional($event->end_time)->toIso8601String(),
                            'eventAttendanceMode' => 'https://schema.org/OnlineEventAttendanceMode',
                            'organizer' => [
                                '@type' => 'Organization',
                                'name' => self::BRAND_NAME,
                                'url' => $siteUrl,
                            ],
                        ]],
                    ];
                }
            }
        } catch (\Throwable $e) {
            // Safe fallback
        }

        return null;
    }

    /**
     * @return array<string, mixed>
     */
    private static function organizationSchema(string $siteUrl, string $logoUrl): array
    {
        return [
            '@context' => 'https://schema.org',
            '@type' => 'EducationalOrganization',
            'name' => self::BRAND_NAME,
            'alternateName' => [self::SHORT_NAME, 'LSA'],
            'slogan' => self::MOTTO,
            'url' => $siteUrl,
            'logo' => $logoUrl,
            'image' => $siteUrl . '/icons/og-image.png',
            'description' => self::DEFAULT_DESCRIPTION,
            'email' => 'info@libertystudyabroad.com',
            'telephone' => '+255774059981',
            'areaServed' => 'Worldwide',
            'contactPoint' => [[
                '@type' => 'ContactPoint',
                'telephone' => '+255774059981',
                'contactType' => 'admissions',
                'email' => 'info@libertystudyabroad.com',
                'availableLanguage' => ['English'],
            ]],
            'knowsAbout' => [
                'International University Admissions',
                'Study Abroad Scholarships',
                'Student Visa Guidance',
                'Undergraduate and Postgraduate Study Abroad',
                'Study in UK, Malaysia, Turkey, India, Northern Cyprus, and Mauritius',
            ],
        ];
    }

    /**
     * @return array<string, mixed>
     */
    private static function websiteSchema(string $siteUrl): array
    {
        return [
            '@context' => 'https://schema.org',
            '@type' => 'WebSite',
            'name' => self::BRAND_NAME,
            'alternateName' => self::SHORT_NAME,
            'url' => $siteUrl,
            'potentialAction' => [
                '@type' => 'SearchAction',
                'target' => $siteUrl . '/universities?search={search_term_string}',
                'query-input' => 'required name=search_term_string',
            ],
        ];
    }

    /**
     * @return array<string, mixed>
     */
    private static function faqSchema(): array
    {
        return [
            '@context' => 'https://schema.org',
            '@type' => 'FAQPage',
            'mainEntity' => [
                [
                    '@type' => 'Question',
                    'name' => 'How do I apply to international universities through Liberty Study Abroad Consultancy?',
                    'acceptedAnswer' => [
                        '@type' => 'Answer',
                        'text' => 'Browse accredited partner universities and degree programs on libertystudyabroad.com, submit your online application with passport, transcripts, and English proof, or book a free 1-on-1 consultation with our senior admissions counselors.',
                    ],
                ],
                [
                    '@type' => 'Question',
                    'name' => 'Does Liberty Study Abroad help with scholarships and student visas?',
                    'acceptedAnswer' => [
                        '@type' => 'Answer',
                        'text' => 'Yes. Liberty Study Abroad Consultancy assists international applicants with merit scholarships, tuition grants, CAS/I-20 documentation, proof of funds audits, student visa applications, and mock embassy interviews.',
                    ],
                ],
                [
                    '@type' => 'Question',
                    'name' => 'Which study destinations does Liberty Study Abroad support?',
                    'acceptedAnswer' => [
                        '@type' => 'Answer',
                        'text' => 'We place students at accredited partner universities in the United Kingdom, Malaysia, Turkey, India, Northern Cyprus, Mauritius, Germany, Europe, and North America.',
                    ],
                ],
            ],
        ];
    }

    /**
     * @return array<string, mixed>
     */
    private static function breadcrumbSchema(string $siteUrl, string $path, string $pageTitle): array
    {
        $segments = array_values(array_filter(explode('/', trim($path, '/'))));
        $items = [[
            '@type' => 'ListItem',
            'position' => 1,
            'name' => 'Home',
            'item' => $siteUrl . '/',
        ]];

        $accum = '';
        foreach ($segments as $index => $segment) {
            $accum .= '/' . $segment;
            $isLast = $index === count($segments) - 1;
            $items[] = [
                '@type' => 'ListItem',
                'position' => $index + 2,
                'name' => $isLast ? trim(explode('|', $pageTitle)[0]) : Str::headline($segment),
                'item' => $siteUrl . $accum,
            ];
        }

        return [
            '@context' => 'https://schema.org',
            '@type' => 'BreadcrumbList',
            'itemListElement' => $items,
        ];
    }
}

