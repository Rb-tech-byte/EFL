<?php

namespace App\Mail;

use Illuminate\Bus\Queueable;
use Illuminate\Mail\Mailable;
use Illuminate\Mail\Mailables\Address;
use Illuminate\Mail\Mailables\Content;
use Illuminate\Mail\Mailables\Envelope;
use Illuminate\Mail\Mailables\Headers;
use Illuminate\Queue\SerializesModels;

class BrandedNotificationMail extends Mailable
{
    use Queueable, SerializesModels;

    /**
     * @param  array<int, string>  $paragraphs
     */
    public function __construct(
        public string $subjectLine,
        public string $heading,
        public array $paragraphs,
        public ?string $eyebrow = 'Liberty Study Abroad',
        public ?string $actionText = null,
        public ?string $actionUrl = null,
        public ?string $footnote = null,
        public ?string $preheader = null,
    ) {}

    public function envelope(): Envelope
    {
        return new Envelope(
            from: new Address(
                config('mail.from.address', 'info@libertystudyabroad.com'),
                config('mail.from.name', 'Liberty Study Abroad'),
            ),
            replyTo: [
                new Address('hello@libertystudyabroad.com', 'Liberty Study Abroad Support'),
            ],
            subject: $this->subjectLine,
        );
    }

    public function headers(): Headers
    {
        return new Headers(
            text: [
                'List-Unsubscribe' => '<mailto:unsubscribe@libertystudyabroad.com?subject=unsubscribe>',
                'List-Unsubscribe-Post' => 'List-Unsubscribe=One-Click',
                'X-Auto-Response-Suppress' => 'OOF, AutoReply',
            ],
        );
    }

    public function content(): Content
    {
        return new Content(
            view: 'emails.branded',
            text: 'emails.branded-text',
            with: [
                'subjectLine' => $this->subjectLine,
                'eyebrow' => $this->eyebrow,
                'heading' => $this->heading,
                'paragraphs' => $this->paragraphs,
                'actionText' => $this->actionText,
                'actionUrl' => $this->actionUrl,
                'footnote' => $this->footnote,
                'preheader' => $this->preheader ?? ($this->paragraphs[0] ?? $this->heading),
            ],
        );
    }
}

