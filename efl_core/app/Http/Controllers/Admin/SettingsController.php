<?php

namespace App\Http\Controllers\Admin;

use App\Http\Controllers\Controller;
use App\Models\Setting;
use Illuminate\Http\Request;
use Inertia\Inertia;

class SettingsController extends Controller
{
    /**
     * Display categorized Settings Control Center
     */
    public function index()
    {
        return Inertia::render('Admin/Settings/Index');
    }

    /**
     * Display system settings
     */
    public function system()
    {
        $settings = Setting::where('category', 'system')->get()->keyBy('key');

        return Inertia::render('Admin/Settings/System', [
            'settings' => $settings,
        ]);
    }

    /**
     * Update system settings
     */
    public function updateSystem(Request $request)
    {
        $validated = $request->validate([
            'site_name' => 'nullable|string|max:255',
            'site_description' => 'nullable|string',
            'site_logo' => 'nullable|string',
            'site_logo_file' => 'nullable|image|max:2048',
            'site_favicon' => 'nullable|string',
            'site_favicon_file' => 'nullable|image|max:1024',
            'timezone' => 'nullable|string',
            'date_format' => 'nullable|string',
            'time_format' => 'nullable|string',
        ]);

        if ($request->hasFile('site_logo_file')) {
            $path = $request->file('site_logo_file')->store('settings', 'public');
            $validated['site_logo'] = '/storage/' . $path;
        }
        unset($validated['site_logo_file']);

        if ($request->hasFile('site_favicon_file')) {
            $path = $request->file('site_favicon_file')->store('settings', 'public');
            $validated['site_favicon'] = '/storage/' . $path;
        }
        unset($validated['site_favicon_file']);

        foreach ($validated as $key => $value) {
            Setting::set($key, $value, 'system');
        }

        return back()->with('success', 'System settings updated successfully');
    }

    /**
     * Display live meet settings
     */
    public function liveMeet()
    {
        $settings = Setting::where('category', 'live_meet')->get()->keyBy('key');

        return Inertia::render('Admin/Settings/LiveMeet', [
            'settings' => $settings,
        ]);
    }

    /**
     * Update live meet settings
     */
    public function updateLiveMeet(Request $request)
    {
        $validated = $request->validate([
            'zoom_api_key' => 'nullable|string',
            'zoom_api_secret' => 'nullable|string',
            'google_meet_enabled' => 'nullable|boolean',
            'microsoft_teams_enabled' => 'nullable|boolean',
        ]);

        foreach ($validated as $key => $value) {
            Setting::set($key, $value, 'live_meet');
        }

        return back()->with('success', 'Live meet settings updated successfully');
    }

    /**
     * Display panel settings
     */
    public function panel()
    {
        $settings = Setting::where('category', 'panel')->get()->keyBy('key');

        return Inertia::render('Admin/Settings/Panel', [
            'settings' => $settings,
        ]);
    }

    /**
     * Update panel settings
     */
    public function updatePanel(Request $request)
    {
        $validated = $request->validate([
            'admin_theme' => 'nullable|string',
            'items_per_page' => 'nullable|integer',
            'enable_maintenance' => 'nullable|boolean',
            'maintenance_message' => 'nullable|string',
        ]);

        foreach ($validated as $key => $value) {
            Setting::set($key, $value, 'panel');
        }

        return back()->with('success', 'Panel settings updated successfully');
    }

    /**
     * Display storage settings
     */
    public function storage()
    {
        $settings = Setting::where('category', 'storage')->get()->keyBy('key');

        return Inertia::render('Admin/Settings/Storage', [
            'settings' => $settings,
        ]);
    }

    /**
     * Update storage settings
     */
    public function updateStorage(Request $request)
    {
        $validated = $request->validate([
            'storage_driver' => 'nullable|string',
            's3_key' => 'nullable|string',
            's3_secret' => 'nullable|string',
            's3_region' => 'nullable|string',
            's3_bucket' => 'nullable|string',
            'max_upload_size' => 'nullable|integer',
        ]);

        foreach ($validated as $key => $value) {
            Setting::set($key, $value, 'storage');
        }

        return back()->with('success', 'Storage settings updated successfully');
    }

    /**
     * Display email settings & notification event logs
     */
    public function email()
    {
        $settings = Setting::where('category', 'email')->get()->keyBy('key');
        $logs = \App\Models\NotificationLog::with('user:id,name,email')
            ->latest()
            ->take(250)
            ->get()
            ->map(function ($log) {
                return [
                    'id' => $log->id,
                    'channel' => $log->channel,
                    'event_type' => $log->event_type,
                    'recipient' => $log->recipient,
                    'recipient_name' => $log->recipient_name,
                    'subject' => $log->subject,
                    'body_preview' => $log->body_preview,
                    'status' => $log->status,
                    'error_message' => $log->error_message,
                    'payload' => $log->payload,
                    'created_at' => $log->created_at?->format('Y-m-d H:i:s'),
                    'created_human' => $log->created_at?->diffForHumans(),
                ];
            });

        $logStats = [
            'total' => \App\Models\NotificationLog::count(),
            'sent' => \App\Models\NotificationLog::where('status', 'sent')->count(),
            'logged' => \App\Models\NotificationLog::where('status', 'logged')->count(),
            'failed' => \App\Models\NotificationLog::where('status', 'failed')->count(),
            'email_count' => \App\Models\NotificationLog::where('channel', 'email')->count(),
            'sms_count' => \App\Models\NotificationLog::where('channel', 'sms')->count(),
            'message_count' => \App\Models\NotificationLog::where('channel', 'message')->count(),
        ];

        $triggers = [];
        foreach (\App\Services\LsaNotificationService::defaultTriggers() as $key => $default) {
            $triggers[$key] = \App\Services\LsaNotificationService::isTriggerEnabled($key);
        }

        return Inertia::render('Admin/Settings/Email', [
            'settings' => $settings,
            'activeMailer' => \App\Services\LsaNotificationService::activeMailerSummary(),
            'triggers' => $triggers,
            'logs' => $logs,
            'logStats' => $logStats,
        ]);
    }

    /**
     * Update email settings & automated notification triggers
     */
    public function updateEmail(Request $request)
    {
        $validated = $request->validate([
            'mail_driver' => 'nullable|string|in:smtp,sendmail,log,ses,postmark,resend,failover,mailgun',
            'mail_host' => 'nullable|string|max:255',
            'mail_port' => 'nullable|integer|min:1|max:65535',
            'mail_username' => 'nullable|string|max:255',
            'mail_password' => 'nullable|string|max:500',
            'mail_encryption' => 'nullable|string|in:tls,ssl,none,',
            'mail_from_address' => 'nullable|email|max:255',
            'mail_from_name' => 'nullable|string|max:255',
            'notify_welcome' => 'nullable|boolean',
            'notify_password_reset' => 'nullable|boolean',
            'notify_application_submitted' => 'nullable|boolean',
            'notify_application_status' => 'nullable|boolean',
            'notify_appointments' => 'nullable|boolean',
            'notify_enquiries' => 'nullable|boolean',
            'notify_messages' => 'nullable|boolean',
            'notify_marketplace' => 'nullable|boolean',
            'notify_sms_enabled' => 'nullable|boolean',
        ]);

        foreach ($validated as $key => $value) {
            if (str_starts_with($key, 'notify_')) {
                Setting::set($key, $value ? '1' : '0', 'email', 'boolean');
            } else {
                Setting::set($key, $value ?? '', 'email', 'text');
            }
        }

        \App\Services\LsaNotificationService::applyMailSettings();

        return back()->with('success', 'Email server settings and notification triggers saved successfully.');
    }

    /**
     * Send a live LSA-branded test email using the active configuration
     */
    public function testEmail(Request $request)
    {
        $validated = $request->validate([
            'test_email' => 'required|email|max:255',
        ]);

        $log = \App\Services\LsaNotificationService::sendTestEmail($validated['test_email']);

        if ($log->status === 'failed') {
            return back()->with('error', 'Test email failed: ' . ($log->error_message ?: 'Unknown SMTP error. Check your host, port, encryption, and password.'));
        }

        $suffix = $log->status === 'logged'
            ? ' (Recorded using the local Log driver — switch Mail Driver to SMTP for live inbox delivery.)'
            : ' (Delivered via active mail server.)';

        return back()->with('success', "Test email sent to {$validated['test_email']}{$suffix}");
    }

    /**
     * Resend an existing notification log entry
     */
    public function resendNotificationLog(\App\Models\NotificationLog $log)
    {
        $newLog = \App\Services\LsaNotificationService::resendLog($log);

        if ($newLog->status === 'failed') {
            return back()->with('error', 'Resend failed: ' . ($newLog->error_message ?: 'Check mail/SMS configuration.'));
        }

        return back()->with('success', "Notification resent to {$log->recipient} (Status: {$newLog->status}).");
    }

    /**
     * Clear notification delivery event logs
     */
    public function clearNotificationLogs()
    {
        \App\Models\NotificationLog::truncate();

        return back()->with('success', 'Notification event logs cleared.');
    }

    /**
     * Display SMS settings & SMS event logs
     */
    public function sms()
    {
        $settings = Setting::where('category', 'sms')->get()->keyBy('key');
        $smsLogs = \App\Models\NotificationLog::where('channel', 'sms')
            ->latest()
            ->take(100)
            ->get()
            ->map(function ($log) {
                return [
                    'id' => $log->id,
                    'event_type' => $log->event_type,
                    'recipient' => $log->recipient,
                    'recipient_name' => $log->recipient_name,
                    'body_preview' => $log->body_preview,
                    'status' => $log->status,
                    'error_message' => $log->error_message,
                    'created_at' => $log->created_at?->format('Y-m-d H:i:s'),
                    'created_human' => $log->created_at?->diffForHumans(),
                ];
            });

        return Inertia::render('Admin/Settings/SMS', [
            'settings' => $settings,
            'smsLogs' => $smsLogs,
        ]);
    }

    /**
     * Update SMS settings
     */
    public function updateSms(Request $request)
    {
        $validated = $request->validate([
            'sms_provider' => 'nullable|string|in:log,twilio,africastalking,nexmo',
            'sms_sender_id' => 'nullable|string|max:50',
            'twilio_sid' => 'nullable|string|max:255',
            'twilio_token' => 'nullable|string|max:255',
            'twilio_from' => 'nullable|string|max:50',
            'at_username' => 'nullable|string|max:255',
            'at_api_key' => 'nullable|string|max:255',
        ]);

        foreach ($validated as $key => $value) {
            Setting::set($key, $value ?? '', 'sms', 'text');
        }

        return back()->with('success', 'SMS gateway settings updated successfully.');
    }

    /**
     * Send a live LSA-branded test SMS
     */
    public function testSms(Request $request)
    {
        $validated = $request->validate([
            'test_phone' => 'required|string|max:50',
            'test_message' => 'nullable|string|max:300',
        ]);

        $log = \App\Services\LsaNotificationService::sendTestSms(
            $validated['test_phone'],
            $validated['test_message'] ?? null
        );

        if ($log->status === 'failed') {
            return back()->with('error', 'Test SMS failed: ' . ($log->error_message ?: 'Check SMS gateway credentials.'));
        }

        $suffix = $log->status === 'logged'
            ? ' (Recorded in SMS Log mode — configure Twilio or Africa\'s Talking credentials for live carrier delivery.)'
            : ' (Dispatched via SMS gateway.)';

        return back()->with('success', "Test SMS processed for {$validated['test_phone']}{$suffix}");
    }

    /**
     * Display chat messenger settings
     */
    public function chat()
    {
        $settings = Setting::where('category', 'chat')->get()->keyBy('key');

        return Inertia::render('Admin/Settings/Chat', [
            'settings' => $settings,
        ]);
    }

    /**
     * Update chat settings
     */
    public function updateChat(Request $request)
    {
        $validated = $request->validate([
            'chat_enabled' => 'nullable|boolean',
            'pusher_app_id' => 'nullable|string',
            'pusher_key' => 'nullable|string',
            'pusher_secret' => 'nullable|string',
            'pusher_cluster' => 'nullable|string',
        ]);

        foreach ($validated as $key => $value) {
            Setting::set($key, $value, 'chat');
        }

        return back()->with('success', 'Chat settings updated successfully');
    }

    /**
     * Display payment gateway settings
     */
    public function payment()
    {
        $settings = Setting::where('category', 'payment')->get()->keyBy('key');

        return Inertia::render('Admin/Settings/Payment', [
            'settings' => $settings,
        ]);
    }

    /**
     * Update payment settings
     */
    public function updatePayment(Request $request)
    {
        $validated = $request->validate([
            'pesapal_consumer_key' => 'nullable|string',
            'pesapal_consumer_secret' => 'nullable|string',
            'pesapal_environment' => 'nullable|string',
            'offline_payment_enabled' => 'nullable|boolean',
            'offline_payment_instructions' => 'nullable|string',
        ]);

        foreach ($validated as $key => $value) {
            Setting::set($key, $value, 'payment');
        }

        return back()->with('success', 'Payment settings updated successfully');
    }

    /**
     * Display Firebase settings
     */
    public function firebase()
    {
        $settings = Setting::where('category', 'firebase')->get()->keyBy('key');

        return Inertia::render('Admin/Settings/Firebase', [
            'settings' => $settings,
        ]);
    }

    /**
     * Update Firebase settings
     */
    public function updateFirebase(Request $request)
    {
        $validated = $request->validate([
            'firebase_api_key' => 'nullable|string',
            'firebase_auth_domain' => 'nullable|string',
            'firebase_project_id' => 'nullable|string',
            'firebase_storage_bucket' => 'nullable|string',
            'firebase_messaging_sender_id' => 'nullable|string',
            'firebase_app_id' => 'nullable|string',
        ]);

        foreach ($validated as $key => $value) {
            Setting::set($key, $value, 'firebase');
        }

        return back()->with('success', 'Firebase settings updated successfully');
    }

    /**
     * Display homepage settings
     */
    public function homepage()
    {
        $settings = Setting::where('category', 'homepage')->get()->keyBy('key');

        return Inertia::render('Admin/Settings/Homepage', [
            'settings' => $settings,
        ]);
    }

    /**
     * Update homepage settings
     */
    public function updateHomepage(Request $request)
    {
        $validated = $request->validate([
            'hero_title' => 'nullable|string',
            'hero_subtitle' => 'nullable|string',
            'hero_background' => 'nullable|string',
            'hero_background_file' => 'nullable|image|max:5120',
            'featured_section_enabled' => 'nullable|boolean',
            'testimonials_enabled' => 'nullable|boolean',
            'cta_title' => 'nullable|string',
            'cta_subtitle' => 'nullable|string',
            'cta_badge' => 'nullable|string',
            'features_title' => 'nullable|string',
            'features_subtitle' => 'nullable|string',
            'features_images' => 'nullable|string',
        ]);

        if ($request->hasFile('hero_background_file')) {
            $path = $request->file('hero_background_file')->store('settings', 'public');
            $validated['hero_background'] = '/storage/' . $path;
        }
        unset($validated['hero_background_file']);

        foreach ($validated as $key => $value) {
            Setting::set($key, $value, 'homepage');
        }

        return back()->with('success', 'Homepage settings updated successfully');
    }

    /**
     * Display languages
     */
    public function languages()
    {
        $settings = Setting::where('category', 'language')->get()->keyBy('key');

        return Inertia::render('Admin/Settings/Languages', [
            'settings' => $settings,
        ]);
    }

    /**
     * Update language settings
     */
    public function updateLanguages(Request $request)
    {
        $validated = $request->validate([
            'default_language' => 'nullable|string',
            'available_languages' => 'nullable|array',
            'rtl_enabled' => 'nullable|boolean',
        ]);

        foreach ($validated as $key => $value) {
            $valueToStore = is_array($value) ? json_encode($value) : $value;
            Setting::set($key, $valueToStore, 'language', is_array($value) ? 'json' : 'text');
        }

        return back()->with('success', 'Language settings updated successfully');
    }

    /**
     * Display Footer CMS settings
     */
    public function footer()
    {
        return Inertia::render('Admin/Settings/Footer', [
            'footerConfig' => \App\Support\FooterCms::all(),
        ]);
    }

    /**
     * Update Footer CMS settings
     */
    public function updateFooter(Request $request)
    {
        $validated = $request->validate([
            'brand_name' => 'required|string|max:120',
            'brand_subtitle' => 'nullable|string|max:120',
            'brand_description' => 'nullable|string|max:600',
            'platform_title' => 'required|string|max:100',
            'platform_links' => 'array|max:20',
            'platform_links.*.label' => 'required|string|max:100',
            'platform_links.*.href' => 'required|string|max:255',
            'resources_title' => 'required|string|max:100',
            'resources_links' => 'array|max:20',
            'resources_links.*.label' => 'required|string|max:100',
            'resources_links.*.href' => 'required|string|max:255',
            'resources_links.*.highlight' => 'nullable|boolean',
            'contact_title' => 'required|string|max:100',
            'office_address' => 'nullable|string|max:255',
            'contact_email' => 'nullable|email|max:255',
            'whatsapp_number' => 'nullable|string|max:50',
            'whatsapp_prefill' => 'nullable|string|max:300',
            'whatsapp_widget_enabled' => 'nullable|boolean',
            'whatsapp_widget_label' => 'nullable|string|max:80',
            'cta_label' => 'nullable|string|max:100',
            'cta_href' => 'nullable|string|max:255',
            'social_links' => 'nullable|array',
            'social_links.facebook' => 'nullable|string|max:255',
            'social_links.instagram' => 'nullable|string|max:255',
            'social_links.linkedin' => 'nullable|string|max:255',
            'social_links.twitter' => 'nullable|string|max:255',
            'social_links.youtube' => 'nullable|string|max:255',
            'copyright_text' => 'nullable|string|max:255',
            'legal_links' => 'array|max:10',
            'legal_links.*.label' => 'required|string|max:100',
            'legal_links.*.href' => 'required|string|max:255',
        ]);

        // Sanitize all link hrefs against javascript:/data: schemes
        foreach (['platform_links', 'resources_links', 'legal_links'] as $group) {
            if (isset($validated[$group]) && is_array($validated[$group])) {
                $validated[$group] = array_values(array_map(function ($item) {
                    $item['href'] = \App\Support\FooterCms::sanitizeHref($item['href'] ?? '/');
                    if (array_key_exists('highlight', $item)) {
                        $item['highlight'] = (bool) $item['highlight'];
                    }
                    return $item;
                }, $validated[$group]));
            }
        }

        if (isset($validated['cta_href'])) {
            $validated['cta_href'] = \App\Support\FooterCms::sanitizeHref($validated['cta_href']);
        }

        if (isset($validated['social_links']) && is_array($validated['social_links'])) {
            foreach ($validated['social_links'] as $network => $url) {
                $url = trim((string) $url);
                $validated['social_links'][$network] = ($url !== '' && preg_match('/^https?:\/\//i', $url)) ? $url : '';
            }
        }

        foreach ($validated as $key => $value) {
            $isJson = is_array($value);
            $type = $isJson ? 'json' : (is_bool($value) ? 'boolean' : 'text');
            $storedValue = $isJson
                ? json_encode($value, JSON_UNESCAPED_SLASHES | JSON_UNESCAPED_UNICODE)
                : (is_bool($value) ? ($value ? 'true' : 'false') : (string) ($value ?? ''));

            Setting::set("footer_{$key}", $storedValue, 'footer', $type);
        }

        return back()->with('success', 'Footer CMS settings updated successfully.');
    }

    /**
     * Display Official Letterhead, Stamp & Signature settings
     */
    public function documents()
    {
        return Inertia::render('Admin/Settings/Documents', [
            'branding' => \App\Support\DocumentBranding::raw(),
            'defaults' => \App\Support\DocumentBranding::defaults(),
        ]);
    }

    /**
     * Update Official Letterhead, Stamp & Signature settings
     */
    public function updateDocuments(Request $request)
    {
        $validated = $request->validate([
            'official_letterhead' => 'nullable|string|max:500',
            'official_letterhead_file' => 'nullable|file|mimes:png,jpg,jpeg,webp,svg|max:5120',
            'reset_letterhead' => 'nullable|boolean',

            'official_stamp' => 'nullable|string|max:500',
            'official_stamp_file' => 'nullable|file|mimes:png,jpg,jpeg,webp,svg|max:5120',
            'reset_stamp' => 'nullable|boolean',

            'official_signature' => 'nullable|string|max:500',
            'official_signature_file' => 'nullable|file|mimes:png,jpg,jpeg,webp,svg|max:5120',
            'clear_signature' => 'nullable|boolean',

            'signatory_name' => 'nullable|string|max:150',
            'signatory_title' => 'nullable|string|max:200',
            'office_address' => 'nullable|string|max:300',
        ]);

        $current = \App\Support\DocumentBranding::raw();
        $defaults = \App\Support\DocumentBranding::defaults();

        // Official Letterhead
        if ($request->boolean('reset_letterhead')) {
            $letterhead = $defaults['official_letterhead'];
        } elseif ($request->hasFile('official_letterhead_file')) {
            $path = $request->file('official_letterhead_file')->store('settings/documents', 'public');
            $letterhead = '/storage/' . $path;
        } else {
            $letterhead = trim((string) ($validated['official_letterhead'] ?? '')) ?: $current['official_letterhead'];
        }

        // Official Company Stamp
        if ($request->boolean('reset_stamp')) {
            $stamp = $defaults['official_stamp'];
        } elseif ($request->hasFile('official_stamp_file')) {
            $path = $request->file('official_stamp_file')->store('settings/documents', 'public');
            $stamp = '/storage/' . $path;
        } else {
            $stamp = trim((string) ($validated['official_stamp'] ?? '')) ?: $current['official_stamp'];
        }

        // Official Signature (optional custom image; empty uses built-in signature)
        if ($request->boolean('clear_signature')) {
            $signature = '';
        } elseif ($request->hasFile('official_signature_file')) {
            $path = $request->file('official_signature_file')->store('settings/documents', 'public');
            $signature = '/storage/' . $path;
        } else {
            $signature = array_key_exists('official_signature', $validated)
                ? trim((string) ($validated['official_signature'] ?? ''))
                : $current['official_signature'];
        }

        $payload = [
            'official_letterhead' => $letterhead,
            'official_stamp' => $stamp,
            'official_signature' => $signature,
            'signatory_name' => trim((string) ($validated['signatory_name'] ?? '')) ?: $defaults['signatory_name'],
            'signatory_title' => trim((string) ($validated['signatory_title'] ?? '')) ?: $defaults['signatory_title'],
            'office_address' => trim((string) ($validated['office_address'] ?? '')) ?: $defaults['office_address'],
        ];

        foreach ($payload as $key => $value) {
            Setting::set($key, $value, \App\Support\DocumentBranding::CATEGORY, 'text');
        }

        return back()->with('success', 'Official letterhead, stamp, and signature updated successfully.');
    }

    /**
     * Display Public Pages CMS manager
     */
    public function pages()
    {
        return Inertia::render('Admin/Settings/Pages', [
            'pages' => \App\Support\PublicPagesCms::all(),
        ]);
    }

    /**
     * Update a single public page CMS configuration
     */
    public function updatePage(Request $request, string $slug)
    {
        $validated = $request->validate([
            'pageTitle' => 'required|string|max:255',
            'badge' => 'nullable|string|max:160',
            'heading' => 'required|string|max:255',
            'accentHeading' => 'nullable|string|max:255',
            'subtitle' => 'nullable|string|max:1200',
            'ctaBadge' => 'nullable|string|max:120',
            'ctaTitle' => 'nullable|string|max:255',
            'ctaSubtitle' => 'nullable|string|max:800',
            'ctaButtonLabel' => 'nullable|string|max:120',
            'ctaButtonHref' => 'nullable|string|max:255',
            'highlights' => 'nullable|array|max:12',
            'highlights.*.title' => 'nullable|string|max:200',
            'highlights.*.description' => 'nullable|string|max:800',
            'highlights.*.link' => 'nullable|string|max:255',
            'highlights.*.linkText' => 'nullable|string|max:120',
            'sections' => 'nullable|array|max:12',
            'sections.*.heading' => 'nullable|string|max:200',
            'sections.*.badge' => 'nullable|string|max:120',
            'sections.*.body' => 'nullable|string|max:1500',
            'sections.*.bullets' => 'nullable',
        ]);

        \App\Support\PublicPagesCms::save($slug, $validated);

        return back()->with('success', 'Page content saved successfully.');
    }

    /**
     * Reset a single public page CMS configuration back to default copy
     */
    public function resetPage(string $slug)
    {
        \App\Support\PublicPagesCms::reset($slug);

        return back()->with('success', 'Page content restored to defaults.');
    }
}
