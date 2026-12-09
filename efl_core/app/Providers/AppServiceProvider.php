<?php

namespace App\Providers;

use App\Mail\BrandedNotificationMail;
use App\Services\LsaNotificationService;
use Illuminate\Auth\Notifications\ResetPassword;
use Illuminate\Support\Facades\Gate;
use Illuminate\Support\Facades\Schema;
use Illuminate\Support\ServiceProvider;

class AppServiceProvider extends ServiceProvider
{
    /**
     * Register any application services.
     */
    public function register(): void
    {
        //
    }

    /**
     * Bootstrap any application services.
     */
    public function boot(): void
    {
        Schema::defaultStringLength(191);

        // Apply Admin -> Settings -> Email configuration at runtime
        LsaNotificationService::applyMailSettings();

        // Customize Laravel's ResetPassword notification to use LSA's branded HTML + plain-text email
        ResetPassword::toMailUsing(function ($notifiable, string $token) {
            $email = method_exists($notifiable, 'getEmailForPasswordReset')
                ? $notifiable->getEmailForPasswordReset()
                : ($notifiable->email ?? '');

            $resetUrl = url(route('password.reset', [
                'token' => $token,
                'email' => $email,
            ], false));

            $expireMinutes = (int) config('auth.passwords.' . config('auth.defaults.passwords') . '.expire', 60);
            $name = $notifiable->name ?? 'Student';

            return (new BrandedNotificationMail(
                subjectLine: 'Reset Your Password — ' . LsaNotificationService::BRAND_NAME,
                heading: 'Password Reset Request',
                paragraphs: [
                    "Hello {$name}, we received a request to reset the password for your " . LsaNotificationService::BRAND_NAME . ' account.',
                    'Click the secure button below to choose a new password. If you did not request a password reset, you can safely ignore this email and your account will remain secure.',
                ],
                eyebrow: LsaNotificationService::BRAND_NAME . ' • Account Security',
                actionText: 'Reset My Password',
                actionUrl: $resetUrl,
                footnote: "This password reset link will expire in {$expireMinutes} minutes for your security.",
                preheader: 'Reset your Liberty Study Abroad Consultancy account password.',
                details: [
                    'Account Email' => $email,
                    'Link Validity' => "{$expireMinutes} minutes",
                ],
                badgeText: 'PASSWORD RESET',
                badgeTone: 'gold',
            ))->to($email);
        });

        Gate::define('admin', function ($user) {
            return $user->role === 'admin';
        });

        Gate::define('staff', function ($user) {
            return $user->role === 'staff';
        });

        Gate::define('student', function ($user) {
            return $user->role === 'student';
        });

        Gate::define('author', function ($user) {
            return $user->role === 'author';
        });
    }
}
