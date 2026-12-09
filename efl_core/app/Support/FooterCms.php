<?php

namespace App\Support;

use App\Models\Setting;
use Illuminate\Support\Facades\Schema;

class FooterCms
{
    /**
     * Default dynamic footer configuration.
     *
     * @return array<string, mixed>
     */
    public static function defaults(): array
    {
        return [
            'brand_name' => 'Liberty',
            'brand_subtitle' => 'Study Abroad',
            'brand_description' => 'Redefining global education through accredited partner institutions, scholarship access, and personalized admissions counseling.',
            'platform_title' => 'Platform',
            'platform_links' => [
                ['label' => 'Universities', 'href' => '/universities'],
                ['label' => 'Degree Programs', 'href' => '/programs'],
                ['label' => 'Scholarships & Grants', 'href' => '/scholarships'],
                ['label' => 'Short Courses', 'href' => '/short-courses'],
                ['label' => 'Online Degrees', 'href' => '/online-degrees'],
            ],
            'resources_title' => 'Resources',
            'resources_links' => [
                ['label' => 'Ask an Advisor', 'href' => '/appointments', 'highlight' => true],
                ['label' => 'Student Portal', 'href' => '/student-portal', 'highlight' => false],
                ['label' => 'Success Center', 'href' => '/success-center', 'highlight' => false],
                ['label' => 'Blog & Stories', 'href' => '/blog', 'highlight' => false],
                ['label' => 'Help Center & FAQs', 'href' => '/faq', 'highlight' => false],
            ],
            'contact_title' => 'Contact & Support',
            'office_address' => 'Knowledge City & Global Admissions Center',
            'contact_email' => 'hello@libertystudyabroad.com',
            'whatsapp_number' => '+255 747 003 357',
            'whatsapp_prefill' => 'Hello Liberty Study Abroad, I would like admissions guidance.',
            'whatsapp_widget_enabled' => true,
            'whatsapp_widget_label' => 'WhatsApp Support',
            'cta_label' => 'Send Message Form →',
            'cta_href' => '/contact',
            'social_links' => [
                'facebook' => '',
                'instagram' => '',
                'linkedin' => '',
                'twitter' => '',
                'youtube' => '',
            ],
            'copyright_text' => '© {year} LIBERTY STUDY ABROAD. ALL RIGHTS RESERVED.',
            'legal_links' => [
                ['label' => 'Privacy Policy', 'href' => '/privacy'],
                ['label' => 'Terms of Service', 'href' => '/terms'],
                ['label' => 'Cookie Settings', 'href' => '/cookies'],
            ],
        ];
    }

    /**
     * Load footer CMS settings merged over defaults.
     *
     * @return array<string, mixed>
     */
    public static function all(): array
    {
        $config = self::defaults();

        try {
            if (!Schema::hasTable('settings')) {
                return $config;
            }

            $stored = Setting::where('category', 'footer')->pluck('value', 'key');
            if ($stored->isEmpty()) {
                return $config;
            }

            foreach (['brand_name', 'brand_subtitle', 'brand_description', 'platform_title', 'resources_title', 'contact_title', 'office_address', 'contact_email', 'whatsapp_number', 'whatsapp_prefill', 'whatsapp_widget_label', 'cta_label', 'cta_href', 'copyright_text'] as $textKey) {
                if (isset($stored["footer_{$textKey}"]) && $stored["footer_{$textKey}"] !== null) {
                    $config[$textKey] = (string) $stored["footer_{$textKey}"];
                }
            }

            if (isset($stored['footer_whatsapp_widget_enabled'])) {
                $val = $stored['footer_whatsapp_widget_enabled'];
                $config['whatsapp_widget_enabled'] = filter_var($val, FILTER_VALIDATE_BOOLEAN);
            }

            foreach (['platform_links', 'resources_links', 'legal_links', 'social_links'] as $jsonKey) {
                if (!empty($stored["footer_{$jsonKey}"])) {
                    $decoded = json_decode((string) $stored["footer_{$jsonKey}"], true);
                    if (is_array($decoded)) {
                        $config[$jsonKey] = $jsonKey === 'social_links'
                            ? array_merge($config['social_links'], $decoded)
                            : $decoded;
                    }
                }
            }
        } catch (\Throwable $e) {
            // Fall back safely to defaults
        }

        return $config;
    }

    /**
     * Sanitize internal or external link URLs (blocks javascript:/data: injection).
     */
    public static function sanitizeHref(?string $href): string
    {
        $href = trim((string) $href);
        if ($href === '') {
            return '/';
        }
        if (preg_match('/^(https?:\/\/|mailto:|tel:|\/|#)/i', $href)) {
            return $href;
        }
        return '/' . ltrim($href, '/');
    }
}

