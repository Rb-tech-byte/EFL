<?php

namespace App\Console\Commands;

use App\Mail\BrandedNotificationMail;
use Illuminate\Console\Command;
use Illuminate\Support\Facades\Mail;

class SendTestMail extends Command
{
    protected $signature = 'mail:test {recipient : Destination email address (e.g. Gmail, Outlook, IBM)}';

    protected $description = 'Send a branded multipart HTML + plain-text deliverability test email';

    public function handle(): int
    {
        $recipient = (string) $this->argument('recipient');

        if (!filter_var($recipient, FILTER_VALIDATE_EMAIL)) {
            $this->error("Invalid email address: {$recipient}");
            return self::FAILURE;
        }

        $this->info("Sending multipart HTML + plain-text test email to {$recipient} via mailer [" . config('mail.default') . ']...');

        try {
            Mail::to($recipient)->send(new BrandedNotificationMail(
                subjectLine: 'Liberty Study Abroad — Email Deliverability Verification',
                heading: 'Email Delivery & Security Verified',
                paragraphs: [
                    'This verification message confirms that Liberty Study Abroad (libertystudyabroad.com) is sending properly formatted HTML and plain-text multipart emails.',
                    'Mail server: ' . (config('mail.mailers.smtp.host') ?: config('mail.default')) . ' | From: ' . config('mail.from.address'),
                    'Inspect the original headers in Gmail, Outlook, or IBM Mail to verify SPF (PASS), DKIM (PASS), DMARC (PASS), and TLS encryption.',
                ],
                eyebrow: 'System Verification',
                actionText: 'Visit Liberty Study Abroad',
                actionUrl: config('app.url', 'https://libertystudyabroad.com'),
                footnote: 'Sent at ' . now()->toIso8601String() . ' UTC.',
            ));

            $this->info("Test email dispatched cleanly to {$recipient}.");
            return self::SUCCESS;
        } catch (\Throwable $e) {
            $this->error('Failed to send test email: ' . $e->getMessage());
            return self::FAILURE;
        }
    }
}

