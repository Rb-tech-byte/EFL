<?php

namespace App\Services;

use App\Mail\BrandedNotificationMail;
use App\Models\Application;
use App\Models\Appointment;
use App\Models\Author;
use App\Models\Book;
use App\Models\Enquiry;
use App\Models\Message;
use App\Models\NotificationLog;
use App\Models\Setting;
use App\Models\SystemNotification;
use App\Models\User;
use Illuminate\Support\Facades\Http;
use Illuminate\Support\Facades\Log;
use Illuminate\Support\Facades\Mail;
use Illuminate\Support\Facades\Schema;
use Illuminate\Support\Str;
use Illuminate\Support\Testing\Fakes\MailFake;

class LsaNotificationService
{
    public const BRAND_NAME = 'Liberty Study Abroad Consultancy';
    public const BRAND_SHORT = 'Liberty Study Abroad';
    public const BRAND_TAGLINE = 'DREAM • PLAN • STUDY • ACHIEVE';
    public const BRAND_PHONE = '+255 774 059 981';
    public const BRAND_WHATSAPP = '+255 774 059 981';
    public const BRAND_EMAIL = 'info@libertystudyabroad.com';

    /**
     * Default trigger toggles (enabled unless explicitly turned off in Admin -> Settings -> Email).
     *
     * @return array<string, bool>
     */
    public static function defaultTriggers(): array
    {
        return [
            'notify_welcome' => true,
            'notify_password_reset' => true,
            'notify_application_submitted' => true,
            'notify_application_status' => true,
            'notify_appointments' => true,
            'notify_enquiries' => true,
            'notify_messages' => true,
            'notify_marketplace' => true,
            'notify_sms_enabled' => true,
        ];
    }

    /**
     * Load email settings from the database safely.
     *
     * @return array<string, string|null>
     */
    public static function getEmailSettings(): array
    {
        try {
            if (! Schema::hasTable('settings')) {
                return [];
            }

            return Setting::where('category', 'email')->pluck('value', 'key')->toArray();
        } catch (\Throwable) {
            return [];
        }
    }

    /**
     * Load SMS settings from the database safely.
     *
     * @return array<string, string|null>
     */
    public static function getSmsSettings(): array
    {
        try {
            if (! Schema::hasTable('settings')) {
                return [];
            }

            return Setting::where('category', 'sms')->pluck('value', 'key')->toArray();
        } catch (\Throwable) {
            return [];
        }
    }

    /**
     * Hydrate Laravel's runtime mail configuration from Admin -> Settings -> Email.
     */
    public static function applyMailSettings(bool $forceInTests = false): void
    {
        $db = self::getEmailSettings();
        if (empty($db)) {
            return;
        }

        $isTesting = app()->runningUnitTests() && ! $forceInTests;
        $driver = trim((string) ($db['mail_driver'] ?? ''));
        $host = trim((string) ($db['mail_host'] ?? ''));
        $port = (int) ($db['mail_port'] ?? 0);
        $username = trim((string) ($db['mail_username'] ?? ''));
        $password = (string) ($db['mail_password'] ?? '');
        $encryption = strtolower(trim((string) ($db['mail_encryption'] ?? '')));
        $fromAddress = trim((string) ($db['mail_from_address'] ?? ''));
        $fromName = trim((string) ($db['mail_from_name'] ?? ''));

        $updates = [];

        if (! $isTesting && $driver !== '' && in_array($driver, ['smtp', 'sendmail', 'log', 'array', 'ses', 'postmark', 'resend', 'failover'], true)) {
            $updates['mail.default'] = $driver;
        }

        if ($host !== '') {
            $updates['mail.mailers.smtp.host'] = $host;
        }
        if ($port > 0) {
            $updates['mail.mailers.smtp.port'] = $port;
        }
        if ($username !== '') {
            $updates['mail.mailers.smtp.username'] = $username;
        }
        if ($password !== '') {
            $updates['mail.mailers.smtp.password'] = $password;
        }

        if ($encryption !== '') {
            if ($encryption === 'ssl' || $encryption === 'smtps') {
                $updates['mail.mailers.smtp.scheme'] = 'smtps';
            } elseif ($encryption === 'tls' || $encryption === 'starttls' || $encryption === 'smtp') {
                $updates['mail.mailers.smtp.scheme'] = 'smtp';
            } elseif ($encryption === 'none' || $encryption === 'null') {
                $updates['mail.mailers.smtp.scheme'] = null;
            }
        } elseif ($port === 465) {
            $updates['mail.mailers.smtp.scheme'] = 'smtps';
        }

        if ($fromAddress !== '' && filter_var($fromAddress, FILTER_VALIDATE_EMAIL)) {
            $updates['mail.from.address'] = $fromAddress;
        }
        if ($fromName !== '') {
            $updates['mail.from.name'] = $fromName;
        }

        if (! empty($updates)) {
            config($updates);

            if (! (Mail::getFacadeRoot() instanceof MailFake)) {
                try {
                    Mail::purge();
                } catch (\Throwable) {
                    // Ignore if mailer manager has not resolved yet
                }
            }
        }
    }

    /**
     * Check whether a specific notification trigger is enabled.
     */
    public static function isTriggerEnabled(string $triggerKey): bool
    {
        $key = str_starts_with($triggerKey, 'notify_') ? $triggerKey : "notify_{$triggerKey}";
        $db = self::getEmailSettings();

        if (! array_key_exists($key, $db) || $db[$key] === null || $db[$key] === '') {
            return self::defaultTriggers()[$key] ?? true;
        }

        return ! in_array(strtolower((string) $db[$key]), ['0', 'false', 'off', 'no'], true);
    }

    /**
     * Return a summary of the active runtime mail configuration for the Admin UI.
     *
     * @return array<string, mixed>
     */
    public static function activeMailerSummary(): array
    {
        self::applyMailSettings();
        $db = self::getEmailSettings();

        $scheme = config('mail.mailers.smtp.scheme');
        $encryptionLabel = $scheme === 'smtps'
            ? 'SSL (smtps)'
            : ($scheme === 'smtp' ? 'TLS / STARTTLS' : 'None');

        return [
            'driver' => (string) config('mail.default', 'log'),
            'host' => (string) config('mail.mailers.smtp.host', ''),
            'port' => (int) config('mail.mailers.smtp.port', 587),
            'encryption' => $encryptionLabel,
            'username' => (string) config('mail.mailers.smtp.username', ''),
            'from_address' => (string) config('mail.from.address', self::BRAND_EMAIL),
            'from_name' => (string) config('mail.from.name', self::BRAND_NAME),
            'db_configured' => ! empty($db['mail_host']) || ! empty($db['mail_driver']),
        ];
    }

    /**
     * Send a branded LSA email and persist a delivery log entry.
     */
    public static function sendEmail(
        string $to,
        BrandedNotificationMail $mailable,
        string $eventType,
        ?string $recipientName = null,
        ?int $userId = null,
        array $meta = []
    ): NotificationLog {
        self::applyMailSettings();

        $mailer = (string) config('mail.default', 'log');
        $payload = array_merge($meta, [
            'mailer' => $mailer,
            'subject' => $mailable->subjectLine,
            'eyebrow' => $mailable->eyebrow,
            'heading' => $mailable->heading,
            'paragraphs' => $mailable->paragraphs,
            'action_text' => $mailable->actionText,
            'action_url' => $mailable->actionUrl,
            'footnote' => $mailable->footnote,
            'preheader' => $mailable->preheader,
            'details' => $mailable->details,
            'badge_text' => $mailable->badgeText,
            'badge_tone' => $mailable->badgeTone,
        ]);

        $preview = Str::limit(implode(' ', $mailable->paragraphs), 350);

        try {
            Mail::to($to)->send($mailable);

            $status = ($mailer === 'log') ? 'logged' : 'sent';

            return self::createLog([
                'channel' => 'email',
                'event_type' => $eventType,
                'recipient' => $to,
                'recipient_name' => $recipientName,
                'subject' => $mailable->subjectLine,
                'body_preview' => $preview,
                'status' => $status,
                'error_message' => null,
                'payload' => $payload,
                'user_id' => $userId,
            ]);
        } catch (\Throwable $e) {
            Log::warning("LSA email delivery failed [{$eventType}] to {$to}: {$e->getMessage()}");

            return self::createLog([
                'channel' => 'email',
                'event_type' => $eventType,
                'recipient' => $to,
                'recipient_name' => $recipientName,
                'subject' => $mailable->subjectLine,
                'body_preview' => $preview,
                'status' => 'failed',
                'error_message' => Str::limit($e->getMessage(), 1000),
                'payload' => $payload,
                'user_id' => $userId,
            ]);
        }
    }

    /**
     * Send an LSA-branded SMS via Twilio, Africa's Talking, or log driver, and record it in notification_logs.
     */
    public static function sendSms(
        ?string $phone,
        string $message,
        string $eventType,
        ?string $recipientName = null,
        ?int $userId = null,
        array $meta = []
    ): ?NotificationLog {
        $cleanedPhone = self::normalizePhone($phone);
        if (! $cleanedPhone) {
            return null;
        }

        if (! self::isTriggerEnabled('sms_enabled')) {
            return null;
        }

        $smsSettings = self::getSmsSettings();
        $senderLabel = trim((string) ($smsSettings['sms_sender_id'] ?? self::BRAND_SHORT)) ?: self::BRAND_SHORT;
        $prefix = "[{$senderLabel}] ";
        $brandedMessage = Str::startsWith($message, '[') ? $message : $prefix . trim($message);

        $provider = strtolower(trim((string) ($smsSettings['sms_provider'] ?? 'log')));
        $payload = array_merge($meta, [
            'provider' => $provider,
            'message' => $brandedMessage,
            'sender_id' => $senderLabel,
        ]);

        try {
            if ($provider === 'twilio' && ! app()->runningUnitTests()) {
                $sid = trim((string) ($smsSettings['twilio_sid'] ?? ''));
                $token = trim((string) ($smsSettings['twilio_token'] ?? ''));
                $from = trim((string) ($smsSettings['twilio_from'] ?? ''));

                if ($sid !== '' && $token !== '' && $from !== '') {
                    $response = Http::timeout(10)
                        ->withBasicAuth($sid, $token)
                        ->asForm()
                        ->post("https://api.twilio.com/2010-04-01/Accounts/{$sid}/Messages.json", [
                            'From' => $from,
                            'To' => $cleanedPhone,
                            'Body' => $brandedMessage,
                        ]);

                    if ($response->successful()) {
                        return self::createLog([
                            'channel' => 'sms',
                            'event_type' => $eventType,
                            'recipient' => $cleanedPhone,
                            'recipient_name' => $recipientName,
                            'subject' => "{$senderLabel} SMS",
                            'body_preview' => Str::limit($brandedMessage, 320),
                            'status' => 'sent',
                            'payload' => array_merge($payload, ['sid' => $response->json('sid')]),
                            'user_id' => $userId,
                        ]);
                    }

                    throw new \RuntimeException('Twilio API error (' . $response->status() . '): ' . Str::limit($response->body(), 300));
                }
            }

            if ($provider === 'africastalking' && ! app()->runningUnitTests()) {
                $atUser = trim((string) ($smsSettings['at_username'] ?? ''));
                $atKey = trim((string) ($smsSettings['at_api_key'] ?? ''));

                if ($atUser !== '' && $atKey !== '') {
                    $endpoint = $atUser === 'sandbox'
                        ? 'https://api.sandbox.africastalking.com/version1/messaging'
                        : 'https://api.africastalking.com/version1/messaging';

                    $form = [
                        'username' => $atUser,
                        'to' => $cleanedPhone,
                        'message' => $brandedMessage,
                    ];
                    if (! empty($smsSettings['sms_sender_id'])) {
                        $form['from'] = trim((string) $smsSettings['sms_sender_id']);
                    }

                    $response = Http::timeout(10)
                        ->withHeaders([
                            'apiKey' => $atKey,
                            'Accept' => 'application/json',
                        ])
                        ->asForm()
                        ->post($endpoint, $form);

                    if ($response->successful()) {
                        return self::createLog([
                            'channel' => 'sms',
                            'event_type' => $eventType,
                            'recipient' => $cleanedPhone,
                            'recipient_name' => $recipientName,
                            'subject' => "{$senderLabel} SMS",
                            'body_preview' => Str::limit($brandedMessage, 320),
                            'status' => 'sent',
                            'payload' => $payload,
                            'user_id' => $userId,
                        ]);
                    }

                    throw new \RuntimeException("Africa's Talking API error (" . $response->status() . '): ' . Str::limit($response->body(), 300));
                }
            }

            // Fallback: log SMS cleanly so it is traceable in notification logs and laravel.log
            Log::info("LSA SMS [{$eventType}] to {$cleanedPhone}: {$brandedMessage}");

            return self::createLog([
                'channel' => 'sms',
                'event_type' => $eventType,
                'recipient' => $cleanedPhone,
                'recipient_name' => $recipientName,
                'subject' => "{$senderLabel} SMS",
                'body_preview' => Str::limit($brandedMessage, 320),
                'status' => 'logged',
                'payload' => $payload,
                'user_id' => $userId,
            ]);
        } catch (\Throwable $e) {
            Log::warning("LSA SMS delivery failed [{$eventType}] to {$cleanedPhone}: {$e->getMessage()}");

            return self::createLog([
                'channel' => 'sms',
                'event_type' => $eventType,
                'recipient' => $cleanedPhone,
                'recipient_name' => $recipientName,
                'subject' => "{$senderLabel} SMS",
                'body_preview' => Str::limit($brandedMessage, 320),
                'status' => 'failed',
                'error_message' => Str::limit($e->getMessage(), 1000),
                'payload' => $payload,
                'user_id' => $userId,
            ]);
        }
    }

    /**
     * Send an LSA-branded in-app portal message and record it in notification_logs.
     */
    public static function sendBrandedMessage(
        ?int $senderId,
        int $recipientId,
        string $subject,
        string $body,
        string $eventType = 'portal_message'
    ): ?Message {
        try {
            $resolvedSenderId = $senderId;
            if (! $resolvedSenderId || $resolvedSenderId === $recipientId) {
                $resolvedSenderId = User::where('role', 'admin')
                    ->where('id', '!=', $recipientId)
                    ->value('id') ?? User::where('id', '!=', $recipientId)->value('id') ?? $recipientId;
            }

            $signature = "\n\n—\n" . self::BRAND_NAME . "\n" . self::BRAND_TAGLINE . "\nEmail: " . self::BRAND_EMAIL . ' | WhatsApp: ' . self::BRAND_WHATSAPP;
            $fullBody = Str::contains($body, self::BRAND_NAME) ? $body : trim($body) . $signature;

            $message = Message::create([
                'sender_id' => $resolvedSenderId,
                'recipient_id' => $recipientId,
                'subject' => $subject,
                'body' => $fullBody,
                'is_read' => false,
            ]);

            $recipient = User::find($recipientId);

            self::createLog([
                'channel' => 'message',
                'event_type' => $eventType,
                'recipient' => $recipient?->email ?? "user:#{$recipientId}",
                'recipient_name' => $recipient?->name,
                'subject' => $subject,
                'body_preview' => Str::limit(trim($body), 320),
                'status' => 'sent',
                'payload' => ['message_id' => $message->id, 'sender_id' => $resolvedSenderId],
                'user_id' => $recipientId,
            ]);

            return $message;
        } catch (\Throwable $e) {
            Log::warning("LSA branded portal message failed [{$eventType}]: {$e->getMessage()}");

            return null;
        }
    }

    /**
     * Log password reset email events cleanly in notification_logs.
     */
    public static function logPasswordReset(
        string $email,
        string $status,
        ?string $errorMessage = null,
        ?int $userId = null,
        ?string $recipientName = null
    ): NotificationLog {
        return self::createLog([
            'channel' => 'email',
            'event_type' => 'password_reset',
            'recipient' => $email,
            'recipient_name' => $recipientName,
            'subject' => 'Reset Your Password — ' . self::BRAND_SHORT,
            'body_preview' => 'Password reset link issued for your Liberty Study Abroad Consultancy account.',
            'status' => $status,
            'error_message' => $errorMessage ? Str::limit($errorMessage, 1000) : null,
            'payload' => ['mailer' => (string) config('mail.default', 'log')],
            'user_id' => $userId,
        ]);
    }

    /**
     * Send LSA Welcome Email, Welcome SMS (if phone provided), and Welcome In-App Message on registration.
     */
    public static function sendWelcome(User $user, ?string $course = null, ?string $phone = null): void
    {
        $details = [
            'Account Name' => $user->name,
            'Registered Email' => $user->email,
            'Portal Role' => ucfirst((string) ($user->role ?: 'student')),
        ];
        if ($course) {
            $details['Selected Course'] = $course;
        }

        if (self::isTriggerEnabled('welcome')) {
            $mailable = new BrandedNotificationMail(
                subjectLine: 'Welcome to ' . self::BRAND_NAME . ' — Your Global Study Journey Starts Here',
                heading: "Welcome, {$user->name}!",
                paragraphs: [
                    'Thank you for registering with ' . self::BRAND_NAME . '. Your student portal account is now active and ready for exploring accredited international universities, degree programs, and scholarship opportunities.',
                    $course
                        ? "We have noted your interest in {$course}. Our senior admissions advisors are ready to guide you through university selection, document verification, and visa preparation."
                        : 'Log in to your portal to browse partner institutions, submit your admission application, upload supporting documents, or schedule a complimentary counseling session.',
                ],
                eyebrow: self::BRAND_NAME . ' • Welcome',
                actionText: 'Open Your Student Portal',
                actionUrl: url('/dashboard'),
                footnote: 'Need immediate assistance? Reply to this email or reach our admissions desk on WhatsApp at ' . self::BRAND_WHATSAPP . '.',
                preheader: 'Your Liberty Study Abroad Consultancy portal account is ready.',
                details: $details,
                badgeText: 'WELCOME TO LSA',
                badgeTone: 'green',
            );

            self::sendEmail($user->email, $mailable, 'welcome', $user->name, $user->id);

            if ($phone) {
                self::sendSms(
                    $phone,
                    "Welcome {$user->name}! Your Liberty Study Abroad portal account is now active. Visit " . url('/dashboard') . ' or WhatsApp ' . self::BRAND_WHATSAPP . ' for admissions support.',
                    'welcome',
                    $user->name,
                    $user->id
                );
            }
        }

        self::sendBrandedMessage(
            null,
            $user->id,
            'Welcome to ' . self::BRAND_NAME,
            "Hello {$user->name},\n\nWelcome to " . self::BRAND_NAME . "! Your account is active and you can now track your university applications, upload documents, and communicate directly with our admissions advisors." . ($course ? "\n\nSelected Area of Interest: {$course}" : ''),
            'welcome'
        );
    }

    /**
     * Notify student and admissions admins when an application is submitted.
     */
    public static function sendApplicationSubmitted(Application $application): void
    {
        $application->loadMissing(['user', 'program.university']);
        $student = $application->user;
        $data = is_array($application->data) ? $application->data : [];

        $programTitle = $application->program?->title
            ?? ($data['custom_course'] ?? null)
            ?? ($data['course'] ?? null)
            ?? 'International Study Program';
        $universityName = $application->program?->university?->name ?? 'Liberty Study Abroad Partner Network';
        $reference = 'LSA-' . str_pad((string) $application->id, 5, '0', STR_PAD_LEFT);
        $phone = $data['phone'] ?? null;

        if (! self::isTriggerEnabled('application_submitted')) {
            return;
        }

        if ($student && $student->email) {
            $mailable = new BrandedNotificationMail(
                subjectLine: "Application Received ({$reference}) — {$programTitle}",
                heading: 'Your Application Has Been Submitted',
                paragraphs: [
                    "Dear {$student->name}, thank you for submitting your study abroad application through " . self::BRAND_NAME . '.',
                    'Our admissions team has received your file and will verify your academic records, passport copy, and supporting documents. You will receive automatic updates by email, SMS, and inside your portal as your application progresses.',
                ],
                eyebrow: self::BRAND_NAME . ' • Admissions Office',
                actionText: 'Track Application Status',
                actionUrl: route('student.applications'),
                footnote: "Keep your reference number ({$reference}) handy when contacting our admissions desk.",
                preheader: "Application {$reference} for {$programTitle} has been received.",
                details: [
                    'Reference Number' => $reference,
                    'Applicant' => $student->name,
                    'Program / Course' => $programTitle,
                    'Institution' => $universityName,
                    'Current Status' => 'Submitted — Pending Review',
                ],
                badgeText: 'APPLICATION SUBMITTED',
                badgeTone: 'gold',
            );

            self::sendEmail($student->email, $mailable, 'application_submitted', $student->name, $student->id, ['application_id' => $application->id]);

            if ($phone) {
                self::sendSms(
                    (string) $phone,
                    "Hi {$student->name}, your application ({$reference}) for {$programTitle} has been received by Liberty Study Abroad. Track updates in your student portal.",
                    'application_submitted',
                    $student->name,
                    $student->id,
                    ['application_id' => $application->id]
                );
            }
        }

        // Notify admissions administrators by email
        $admins = User::where('role', 'admin')->whereNotNull('email')->get();
        foreach ($admins as $admin) {
            if ($student && $admin->email === $student->email) {
                continue;
            }

            $adminMail = new BrandedNotificationMail(
                subjectLine: "New Application Submitted ({$reference}) — " . ($student?->name ?? 'Applicant'),
                heading: 'New Student Application Requires Review',
                paragraphs: [
                    ($student?->name ?? 'A student') . " has submitted a new application ({$reference}) for {$programTitle}.",
                    'Please review the attached documents, academic profile, and program eligibility from the Admin Applications dashboard.',
                ],
                eyebrow: self::BRAND_NAME . ' • Admin Alert',
                actionText: 'Review Application',
                actionUrl: url("/admin/applications/{$application->id}"),
                details: [
                    'Reference' => $reference,
                    'Applicant' => $student?->name ?? 'N/A',
                    'Email' => $student?->email ?? 'N/A',
                    'Program' => $programTitle,
                    'Institution' => $universityName,
                ],
                badgeText: 'NEW APPLICATION',
                badgeTone: 'blue',
            );

            self::sendEmail($admin->email, $adminMail, 'application_submitted_admin', $admin->name, $admin->id, ['application_id' => $application->id]);
        }
    }

    /**
     * Notify student on every application status transition (accepted, rejected, under_review, submitted, draft).
     */
    public static function sendApplicationStatusUpdated(
        Application $application,
        string $status,
        ?string $notes = null,
        ?int $actorId = null
    ): void {
        $application->loadMissing(['user', 'program.university']);
        $student = $application->user;
        if (! $student) {
            return;
        }

        $data = is_array($application->data) ? $application->data : [];
        $programTitle = $application->program?->title
            ?? ($data['custom_course'] ?? null)
            ?? ($data['course'] ?? null)
            ?? 'International Study Program';
        $universityName = $application->program?->university?->name ?? 'Liberty Study Abroad Partner Network';
        $reference = 'LSA-' . str_pad((string) $application->id, 5, '0', STR_PAD_LEFT);
        $phone = $data['phone'] ?? null;

        $normalized = strtolower(trim($status));
        $statusMeta = match ($normalized) {
            'accepted' => [
                'badge' => 'ADMISSION ACCEPTED',
                'tone' => 'green',
                'label' => 'Accepted',
                'subject' => "Congratulations! Application Accepted ({$reference}) — {$programTitle}",
                'heading' => 'Congratulations — Your Application Has Been Accepted!',
                'paragraphs' => [
                    "Dear {$student->name}, we are delighted to inform you that your application ({$reference}) for {$programTitle} has been ACCEPTED!",
                    'Our admissions counselors will guide you through your official offer letter, tuition deposit instructions, accommodation options, and student visa processing. Please open your portal to view full remarks and next steps.',
                ],
                'sms' => "Congratulations {$student->name}! Your application ({$reference}) for {$programTitle} has been ACCEPTED. Log in to your Liberty Study Abroad portal or WhatsApp " . self::BRAND_WHATSAPP . ' for offer & visa next steps.',
                'event' => 'application_accepted',
            ],
            'rejected' => [
                'badge' => 'APPLICATION DECISION',
                'tone' => 'red',
                'label' => 'Not Approved',
                'subject' => "Application Decision Update ({$reference}) — {$programTitle}",
                'heading' => 'Update Regarding Your Study Application',
                'paragraphs' => [
                    "Dear {$student->name}, thank you for applying to {$programTitle} through " . self::BRAND_NAME . '.',
                    'After careful review of your application and admission criteria, we regret to inform you that this specific application was not approved for the current intake. However, our counselors can immediately recommend alternative partner universities, foundation pathways, or upcoming intakes that match your profile.',
                ],
                'sms' => "Hi {$student->name}, there is a decision update on application {$reference} ({$programTitle}). Please check your Liberty Study Abroad portal or WhatsApp " . self::BRAND_WHATSAPP . ' to discuss alternative options.',
                'event' => 'application_rejected',
            ],
            'under_review' => [
                'badge' => 'UNDER REVIEW',
                'tone' => 'blue',
                'label' => 'Under Review',
                'subject' => "Application Under Review ({$reference}) — {$programTitle}",
                'heading' => 'Your Application Is Now Under Admissions Review',
                'paragraphs' => [
                    "Dear {$student->name}, our admissions officers have started reviewing your application ({$reference}) for {$programTitle}.",
                    'If any additional documents or clarifications are required, we will contact you promptly through email and your student portal.',
                ],
                'sms' => "Hi {$student->name}, your application ({$reference}) for {$programTitle} is now UNDER REVIEW by Liberty Study Abroad admissions.",
                'event' => 'application_under_review',
            ],
            'submitted' => [
                'badge' => 'SUBMITTED',
                'tone' => 'gold',
                'label' => 'Submitted',
                'subject' => "Application Marked as Submitted ({$reference}) — {$programTitle}",
                'heading' => 'Application Status: Submitted',
                'paragraphs' => [
                    "Dear {$student->name}, your application ({$reference}) for {$programTitle} is recorded as Submitted and queued for admissions assessment.",
                ],
                'sms' => "Hi {$student->name}, your application ({$reference}) for {$programTitle} status is now Submitted.",
                'event' => 'application_submitted',
            ],
            default => [
                'badge' => strtoupper(str_replace('_', ' ', $normalized ?: 'UPDATED')),
                'tone' => 'slate',
                'label' => ucwords(str_replace('_', ' ', $normalized ?: 'Updated')),
                'subject' => "Application Status Updated ({$reference}) — {$programTitle}",
                'heading' => 'Your Application Status Has Been Updated',
                'paragraphs' => [
                    "Dear {$student->name}, your application ({$reference}) for {$programTitle} has been updated to: " . ucwords(str_replace('_', ' ', $normalized)) . '.',
                ],
                'sms' => "Hi {$student->name}, your application ({$reference}) status has been updated to " . ucwords(str_replace('_', ' ', $normalized)) . '. Check your Liberty Study Abroad portal for details.',
                'event' => 'application_status_updated',
            ],
        };

        $paragraphs = $statusMeta['paragraphs'];
        if (! empty(trim((string) $notes))) {
            $paragraphs[] = 'Admissions Counselor Remarks: "' . trim((string) $notes) . '"';
        }

        $details = [
            'Reference Number' => $reference,
            'Applicant' => $student->name,
            'Program / Course' => $programTitle,
            'Institution' => $universityName,
            'Decision / Status' => $statusMeta['label'],
        ];
        if (! empty(trim((string) $notes))) {
            $details['Counselor Note'] = Str::limit(trim((string) $notes), 180);
        }

        if (self::isTriggerEnabled('application_status') && $student->email) {
            $mailable = new BrandedNotificationMail(
                subjectLine: $statusMeta['subject'],
                heading: $statusMeta['heading'],
                paragraphs: $paragraphs,
                eyebrow: self::BRAND_NAME . ' • Admissions Decision',
                actionText: 'View Application Details',
                actionUrl: route('student.applications'),
                footnote: 'For personalized guidance, reply to this email or message our advisors on WhatsApp at ' . self::BRAND_WHATSAPP . '.',
                preheader: "Application {$reference} status: {$statusMeta['label']}.",
                details: $details,
                badgeText: $statusMeta['badge'],
                badgeTone: $statusMeta['tone'],
            );

            self::sendEmail(
                $student->email,
                $mailable,
                $statusMeta['event'],
                $student->name,
                $student->id,
                ['application_id' => $application->id, 'status' => $normalized]
            );

            if ($phone) {
                self::sendSms(
                    (string) $phone,
                    $statusMeta['sms'],
                    $statusMeta['event'],
                    $student->name,
                    $student->id,
                    ['application_id' => $application->id, 'status' => $normalized]
                );
            }
        }

        // Branded in-app portal message + notification bell
        $msgBody = implode("\n\n", $paragraphs);
        self::sendBrandedMessage($actorId, $student->id, $statusMeta['subject'], $msgBody, $statusMeta['event']);
    }

    /**
     * Send LSA-branded Email, SMS & In-App Message for consultation appointments.
     */
    public static function sendAppointmentNotification(Appointment $appointment, string $event = 'booked', ?int $actorId = null): void
    {
        $appointment->loadMissing(['user', 'consultant']);
        $student = $appointment->user;
        $consultant = $appointment->consultant;
        $normalized = strtolower(trim($event));

        $recipientEmail = $student?->email;
        $recipientName = $student?->name ?? 'Student';
        $phone = ! empty($appointment->phone) ? trim((string) $appointment->phone) : null;

        // Extract guest email/phone from notes when appointment was booked via public form
        if (! $recipientEmail && ! empty($appointment->notes)) {
            if (preg_match('/Email:\s*([^\s|]+)/i', (string) $appointment->notes, $m)) {
                $recipientEmail = trim($m[1]);
            }
            if (preg_match('/Guest:\s*([^|]+)/i', (string) $appointment->notes, $m)) {
                $recipientName = trim($m[1]);
            }
        }
        if (! $phone && ! empty($appointment->notes) && preg_match('/Phone:\s*([+\d\s\-()]+)/i', (string) $appointment->notes, $m)) {
            $phone = trim($m[1]);
        }

        $meta = match ($normalized) {
            'confirmed' => [
                'badge' => 'APPOINTMENT CONFIRMED',
                'tone' => 'green',
                'subject' => 'Consultation Confirmed — ' . self::BRAND_SHORT,
                'heading' => 'Your Admissions Consultation Is Confirmed',
                'lead' => "Your consultation session with {$consultant?->name} has been confirmed.",
                'event' => 'appointment_confirmed',
            ],
            'completed' => [
                'badge' => 'SESSION COMPLETED',
                'tone' => 'blue',
                'subject' => 'Thank You for Attending Your Consultation — ' . self::BRAND_SHORT,
                'heading' => 'Consultation Session Completed',
                'lead' => 'Thank you for meeting with our admissions counseling team. We look forward to supporting your next step.',
                'event' => 'appointment_completed',
            ],
            'cancelled' => [
                'badge' => 'APPOINTMENT CANCELLED',
                'tone' => 'red',
                'subject' => 'Consultation Cancelled — ' . self::BRAND_SHORT,
                'heading' => 'Your Consultation Session Was Cancelled',
                'lead' => 'Your scheduled consultation has been cancelled. You are welcome to book a new convenient date anytime through our website.',
                'event' => 'appointment_cancelled',
            ],
            default => [
                'badge' => 'APPOINTMENT BOOKED',
                'tone' => 'gold',
                'subject' => 'Consultation Request Received — ' . self::BRAND_SHORT,
                'heading' => 'Your Consultation Session Has Been Scheduled',
                'lead' => 'We have received your consultation booking with ' . self::BRAND_NAME . '.',
                'event' => 'appointment_booked',
            ],
        };

        $details = [
            'Consultation Type' => ucfirst((string) ($appointment->type ?? 'Academic Consultation')),
            'Date' => (string) $appointment->date,
            'Time' => (string) $appointment->time,
            'Status' => ucfirst((string) ($appointment->status ?? $normalized)),
        ];
        if ($consultant) {
            $details['Advisor'] = $consultant->name;
        }
        if (! empty($appointment->meeting_link)) {
            $details['Meeting Link'] = $appointment->meeting_link;
        }

        $paragraphs = [
            "Dear {$recipientName}, {$meta['lead']}",
            ! empty($appointment->meeting_link)
                ? 'Use the meeting link button below at your scheduled time to join your advisor.'
                : 'Our counseling desk will share any final session details or meeting link prior to your scheduled time.',
        ];

        if (self::isTriggerEnabled('appointments') && $recipientEmail && filter_var($recipientEmail, FILTER_VALIDATE_EMAIL)) {
            $mailable = new BrandedNotificationMail(
                subjectLine: $meta['subject'],
                heading: $meta['heading'],
                paragraphs: $paragraphs,
                eyebrow: self::BRAND_NAME . ' • Counseling Desk',
                actionText: ! empty($appointment->meeting_link) ? 'Join Online Meeting' : 'View Appointments',
                actionUrl: ! empty($appointment->meeting_link) ? $appointment->meeting_link : url('/appointments'),
                footnote: 'Need to reschedule? Contact us on WhatsApp at ' . self::BRAND_WHATSAPP . '.',
                details: $details,
                badgeText: $meta['badge'],
                badgeTone: $meta['tone'],
            );

            self::sendEmail($recipientEmail, $mailable, $meta['event'], $recipientName, $student?->id, ['appointment_id' => $appointment->id]);

            if ($phone) {
                self::sendSms(
                    $phone,
                    "Hi {$recipientName}, your Liberty Study Abroad consultation on {$appointment->date} at {$appointment->time} is " . strtoupper((string) ($appointment->status ?? $normalized)) . '.',
                    $meta['event'],
                    $recipientName,
                    $student?->id,
                    ['appointment_id' => $appointment->id]
                );
            }
        }

        if ($student) {
            self::sendBrandedMessage(
                $actorId,
                $student->id,
                $meta['subject'],
                implode("\n\n", $paragraphs) . "\n\nDate: {$appointment->date} | Time: {$appointment->time}",
                $meta['event']
            );
        }

        // Notify assigned Counsellor (or all Counsellors if unassigned) by LSA Email
        if (self::isTriggerEnabled('appointments')) {
            $counsellors = $consultant
                ? collect([$consultant])
                : User::where('role', 'staff')->whereNotNull('email')->get();

            foreach ($counsellors as $counsellor) {
                if (! $counsellor->email || $counsellor->email === $recipientEmail) {
                    continue;
                }

                $counsellorMail = new BrandedNotificationMail(
                    subjectLine: "Counsellor Alert: Appointment {$meta['badge']} — {$recipientName}",
                    heading: "Student Consultation {$meta['badge']}",
                    paragraphs: [
                        "Hello {$counsellor->name}, a consultation appointment for {$recipientName} is scheduled on {$appointment->date} at {$appointment->time}.",
                        'Please review the session details inside your Counsellor Appointments portal.',
                    ],
                    eyebrow: self::BRAND_NAME . ' • Counsellor Desk',
                    actionText: 'Open Counsellor Appointments',
                    actionUrl: url('/staff/appointments'),
                    details: array_merge($details, [
                        'Student' => $recipientName,
                        'Student Email' => $recipientEmail ?: 'Not provided',
                        'Topic' => (string) ($appointment->topic ?: 'Admissions Consultation'),
                    ]),
                    badgeText: 'COUNSELLOR ALERT',
                    badgeTone: 'blue',
                );

                self::sendEmail(
                    $counsellor->email,
                    $counsellorMail,
                    'counsellor_' . $meta['event'],
                    $counsellor->name,
                    $counsellor->id,
                    ['appointment_id' => $appointment->id]
                );
            }
        }
    }

    /**
     * Send confirmation email/SMS to enquirer and alert admins when a public enquiry is submitted.
     */
    public static function sendEnquiryConfirmation(Enquiry $enquiry): void
    {
        if (! self::isTriggerEnabled('enquiries')) {
            return;
        }

        $fullPhone = trim(($enquiry->dial_code ? $enquiry->dial_code . ' ' : '') . ($enquiry->phone ?? ''));
        $details = [
            'Full Name' => $enquiry->full_name,
            'Course of Interest' => $enquiry->course ?: 'General Study Abroad',
            'Entry Level' => $enquiry->entry_level ?: 'Not specified',
            'Preferred Intake' => $enquiry->intake_date ?: 'Next available intake',
        ];

        if ($enquiry->email && filter_var($enquiry->email, FILTER_VALIDATE_EMAIL)) {
            $mailable = new BrandedNotificationMail(
                subjectLine: 'We Received Your Study Enquiry — ' . self::BRAND_NAME,
                heading: "Thank You for Reaching Out, {$enquiry->full_name}",
                paragraphs: [
                    'We have received your study abroad enquiry and assigned it to a senior admissions counselor at ' . self::BRAND_NAME . '.',
                    'An advisor will reach out to you shortly via email or WhatsApp to walk you through matching universities, tuition costs, scholarship eligibility, and admission timelines.',
                ],
                eyebrow: self::BRAND_NAME . ' • Admissions Enquiry',
                actionText: 'Explore Partner Universities',
                actionUrl: url('/universities'),
                footnote: 'Prefer to chat right away? Message us on WhatsApp at ' . self::BRAND_WHATSAPP . '.',
                details: $details,
                badgeText: 'ENQUIRY RECEIVED',
                badgeTone: 'green',
            );

            self::sendEmail($enquiry->email, $mailable, 'enquiry_received', $enquiry->full_name, $enquiry->user_id, ['enquiry_id' => $enquiry->id]);

            if ($fullPhone !== '') {
                self::sendSms(
                    $fullPhone,
                    "Hi {$enquiry->full_name}, thank you for contacting Liberty Study Abroad regarding {$enquiry->course}. An admissions advisor will reach out shortly.",
                    'enquiry_received',
                    $enquiry->full_name,
                    $enquiry->user_id,
                    ['enquiry_id' => $enquiry->id]
                );
            }
        }

        // Notify admins of the new enquiry
        $admins = User::where('role', 'admin')->whereNotNull('email')->get();
        foreach ($admins as $admin) {
            if ($admin->email === $enquiry->email) {
                continue;
            }

            $adminMail = new BrandedNotificationMail(
                subjectLine: "New Study Enquiry — {$enquiry->full_name} ({$enquiry->course})",
                heading: 'New Prospective Student Enquiry',
                paragraphs: [
                    "{$enquiry->full_name} submitted a new study abroad enquiry through the website.",
                    'Please follow up promptly to assist with university recommendations and application onboarding.',
                ],
                eyebrow: self::BRAND_NAME . ' • Lead Alert',
                actionText: 'Open Admin Dashboard',
                actionUrl: route('dashboard'),
                details: array_merge($details, [
                    'Email' => $enquiry->email,
                    'Phone' => $fullPhone ?: 'Not provided',
                    'Nationality' => $enquiry->nationality ?: 'Not provided',
                ]),
                badgeText: 'NEW ENQUIRY',
                badgeTone: 'gold',
            );

            self::sendEmail($admin->email, $adminMail, 'enquiry_admin_alert', $admin->name, $admin->id, ['enquiry_id' => $enquiry->id]);
        }
    }

    /**
     * Send an LSA-branded email alert when a user receives a direct portal message.
     */
    public static function sendDirectMessageAlert(Message $message): void
    {
        if (! self::isTriggerEnabled('messages')) {
            return;
        }

        $message->loadMissing(['sender', 'recipient']);
        $recipient = $message->recipient;
        $sender = $message->sender;

        if (! $recipient || ! $recipient->email) {
            return;
        }

        $subject = $message->subject ?: 'New Message from ' . ($sender?->name ?? self::BRAND_SHORT);
        $excerpt = Str::limit(strip_tags((string) $message->body), 300);

        $mailable = new BrandedNotificationMail(
            subjectLine: "New Portal Message: {$subject}",
            heading: "You Have a New Message from " . ($sender?->name ?? self::BRAND_SHORT),
            paragraphs: [
                "Dear {$recipient->name}, you have received a new message inside your " . self::BRAND_NAME . ' portal.',
                "Message Preview: \"{$excerpt}\"",
            ],
            eyebrow: self::BRAND_NAME . ' • Portal Messages',
            actionText: 'Read & Reply in Portal',
            actionUrl: url('/messages'),
            details: [
                'From' => $sender?->name ?? self::BRAND_SHORT,
                'Subject' => $subject,
            ],
            badgeText: 'NEW MESSAGE',
            badgeTone: 'blue',
        );

        self::sendEmail($recipient->email, $mailable, 'direct_message', $recipient->name, $recipient->id, ['message_id' => $message->id]);
    }

    /**
     * Notify author when their profile is approved or rejected.
     */
    public static function sendAuthorStatusNotification(Author $author, string $status, ?int $actorId = null): void
    {
        $author->loadMissing('user');
        $user = $author->user;
        if (! $user) {
            return;
        }

        $approved = strtolower($status) === 'approved';
        $subject = $approved
            ? 'Author Account Approved — ' . self::BRAND_SHORT
            : 'Author Account Application Update — ' . self::BRAND_SHORT;

        $paragraphs = $approved
            ? [
                "Dear {$user->name}, congratulations! Your author profile ({$author->pen_name}) has been approved on the " . self::BRAND_NAME . ' Digital Library.',
                'You can now upload academic study guides, e-books, and educational resources for students worldwide.',
            ]
            : [
                "Dear {$user->name}, your author account application ({$author->pen_name}) was not approved at this time.",
                'Please contact our editorial team if you would like feedback or wish to resubmit updated credentials.',
            ];

        if (self::isTriggerEnabled('marketplace') && $user->email) {
            $mailable = new BrandedNotificationMail(
                subjectLine: $subject,
                heading: $approved ? 'Your Author Profile Is Approved' : 'Author Profile Application Update',
                paragraphs: $paragraphs,
                eyebrow: self::BRAND_NAME . ' • Digital Library',
                actionText: 'Open Author Dashboard',
                actionUrl: url('/dashboard'),
                badgeText: $approved ? 'AUTHOR APPROVED' : 'AUTHOR UPDATE',
                badgeTone: $approved ? 'green' : 'red',
            );

            self::sendEmail($user->email, $mailable, $approved ? 'author_approved' : 'author_rejected', $user->name, $user->id, ['author_id' => $author->id]);
        }

        self::sendBrandedMessage($actorId, $user->id, $subject, implode("\n\n", $paragraphs), $approved ? 'author_approved' : 'author_rejected');

        SystemNotification::notifyUser(
            $user->id,
            $approved ? 'Author Profile Approved' : 'Author Application Update',
            $paragraphs[0],
            'system',
            '/dashboard',
            $actorId
        );
    }

    /**
     * Notify author when their book is published or unpublished.
     */
    public static function sendBookStatusNotification(Book $book, string $status, ?int $actorId = null): void
    {
        $book->loadMissing('author.user');
        $user = $book->author?->user;
        if (! $user) {
            return;
        }

        $published = strtolower($status) === 'published';
        $subject = $published
            ? "Book Published: {$book->title} — " . self::BRAND_SHORT
            : "Book Unpublished: {$book->title} — " . self::BRAND_SHORT;

        $paragraphs = $published
            ? [
                "Dear {$user->name}, your publication \"{$book->title}\" has been reviewed and published on the " . self::BRAND_NAME . ' Digital Library.',
                'Students can now discover and access your book directly from the marketplace.',
            ]
            : [
                "Dear {$user->name}, your publication \"{$book->title}\" has been moved to unpublished/draft status by our editorial administrators.",
                'Please review your author dashboard or reach out to our team for more details.',
            ];

        if (self::isTriggerEnabled('marketplace') && $user->email) {
            $mailable = new BrandedNotificationMail(
                subjectLine: $subject,
                heading: $published ? 'Your Book Is Now Live!' : 'Publication Status Updated',
                paragraphs: $paragraphs,
                eyebrow: self::BRAND_NAME . ' • Digital Library',
                actionText: 'View Marketplace',
                actionUrl: url('/books'),
                details: [
                    'Book Title' => (string) $book->title,
                    'Status' => $published ? 'Published' : 'Unpublished',
                ],
                badgeText: $published ? 'BOOK PUBLISHED' : 'BOOK UNPUBLISHED',
                badgeTone: $published ? 'green' : 'slate',
            );

            self::sendEmail($user->email, $mailable, $published ? 'book_published' : 'book_unpublished', $user->name, $user->id, ['book_id' => $book->id]);
        }

        self::sendBrandedMessage($actorId, $user->id, $subject, implode("\n\n", $paragraphs), $published ? 'book_published' : 'book_unpublished');
    }

    /**
     * Send a live LSA-branded test email from Admin -> Settings -> Email.
     */
    public static function sendTestEmail(string $to): NotificationLog
    {
        self::applyMailSettings();
        $summary = self::activeMailerSummary();

        $mailable = new BrandedNotificationMail(
            subjectLine: self::BRAND_NAME . ' — Live Email Server Verification',
            heading: 'Email Server Integration Verified',
            paragraphs: [
                'This test message confirms that your ' . self::BRAND_NAME . ' email server configuration is active and delivering branded HTML + plain-text notifications.',
                'All automated student welcome emails, password resets, application decisions (accepted, rejected, under review), consultation updates, and portal message alerts will use this exact verified delivery channel.',
            ],
            eyebrow: self::BRAND_NAME . ' • System Diagnostics',
            actionText: 'Open Email Settings',
            actionUrl: url('/admin/settings/email'),
            footnote: 'Sent via Admin Settings -> Email Server on ' . now()->format('M d, Y H:i:s T') . '.',
            details: [
                'Active Driver' => strtoupper($summary['driver']),
                'SMTP Host' => $summary['host'] ?: 'N/A',
                'Port / Security' => ($summary['port'] ?: 'N/A') . ' (' . $summary['encryption'] . ')',
                'Sender Address' => $summary['from_address'],
            ],
            badgeText: 'TEST VERIFIED',
            badgeTone: 'green',
        );

        return self::sendEmail($to, $mailable, 'test_email', null, auth()->id());
    }

    /**
     * Send a live LSA-branded test SMS from Admin -> Settings -> SMS.
     */
    public static function sendTestSms(string $phone, ?string $customMessage = null): NotificationLog
    {
        $body = trim((string) $customMessage) ?: 'Test SMS verified. Your Liberty Study Abroad Consultancy SMS notifications are active. WhatsApp: ' . self::BRAND_WHATSAPP;

        $log = self::sendSms($phone, $body, 'test_sms', 'Admin Test', auth()->id());

        return $log ?? self::createLog([
            'channel' => 'sms',
            'event_type' => 'test_sms',
            'recipient' => $phone,
            'subject' => self::BRAND_SHORT . ' SMS',
            'body_preview' => $body,
            'status' => 'failed',
            'error_message' => 'Invalid phone number or SMS notifications disabled.',
            'user_id' => auth()->id(),
        ]);
    }

    /**
     * Resend an existing logged email or SMS notification.
     */
    public static function resendLog(NotificationLog $log): NotificationLog
    {
        $payload = is_array($log->payload) ? $log->payload : [];

        if ($log->channel === 'sms') {
            $msg = (string) ($payload['message'] ?? $log->body_preview ?? 'Notification from ' . self::BRAND_NAME);

            return self::sendSms($log->recipient, $msg, $log->event_type, $log->recipient_name, $log->user_id, ['resent_from_log_id' => $log->id])
                ?? $log;
        }

        $paragraphs = ! empty($payload['paragraphs']) && is_array($payload['paragraphs'])
            ? $payload['paragraphs']
            : [($log->body_preview ?: 'Notification from ' . self::BRAND_NAME . '.')];

        $mailable = new BrandedNotificationMail(
            subjectLine: (string) ($payload['subject'] ?? $log->subject ?? self::BRAND_NAME . ' Notification'),
            heading: (string) ($payload['heading'] ?? $log->subject ?? 'Important Update'),
            paragraphs: $paragraphs,
            eyebrow: (string) ($payload['eyebrow'] ?? self::BRAND_NAME),
            actionText: $payload['action_text'] ?? null,
            actionUrl: $payload['action_url'] ?? null,
            footnote: $payload['footnote'] ?? null,
            preheader: $payload['preheader'] ?? null,
            details: is_array($payload['details'] ?? null) ? $payload['details'] : [],
            badgeText: $payload['badge_text'] ?? 'RESENT NOTIFICATION',
            badgeTone: (string) ($payload['badge_tone'] ?? 'green'),
        );

        return self::sendEmail(
            $log->recipient,
            $mailable,
            $log->event_type,
            $log->recipient_name,
            $log->user_id,
            ['resent_from_log_id' => $log->id]
        );
    }

    protected static function normalizePhone(?string $phone): ?string
    {
        if (! $phone) {
            return null;
        }

        $cleaned = preg_replace('/[^\d+]/', '', trim($phone));
        if (! $cleaned || strlen(preg_replace('/\D/', '', $cleaned)) < 7) {
            return null;
        }

        return $cleaned;
    }

    /**
     * @param  array<string, mixed>  $attributes
     */
    protected static function createLog(array $attributes): NotificationLog
    {
        try {
            if (Schema::hasTable('notification_logs')) {
                return NotificationLog::create($attributes);
            }
        } catch (\Throwable $e) {
            Log::warning('Failed to persist notification_logs row: ' . $e->getMessage());
        }

        return new NotificationLog($attributes);
    }
}
