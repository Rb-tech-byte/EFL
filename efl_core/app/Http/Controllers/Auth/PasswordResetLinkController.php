<?php

namespace App\Http\Controllers\Auth;

use App\Http\Controllers\Controller;
use App\Models\User;
use App\Services\LsaNotificationService;
use Illuminate\Http\RedirectResponse;
use Illuminate\Http\Request;
use Illuminate\Support\Facades\Log;
use Illuminate\Support\Facades\Password;
use Illuminate\Validation\ValidationException;
use Inertia\Inertia;
use Inertia\Response;

class PasswordResetLinkController extends Controller
{
    /**
     * Display the password reset link request view.
     */
    public function create(): Response
    {
        return Inertia::render('Auth/ForgotPassword', [
            'status' => session('status'),
        ]);
    }

    /**
     * Handle an incoming password reset link request.
     *
     * @throws \Illuminate\Validation\ValidationException
     */
    public function store(Request $request): RedirectResponse
    {
        $request->validate([
            'email' => 'required|email',
        ]);

        // Hydrate live email server settings saved in Admin -> Settings -> Email
        LsaNotificationService::applyMailSettings();

        $email = (string) $request->input('email');
        $user = User::where('email', $email)->first();

        try {
            $status = Password::sendResetLink(
                $request->only('email')
            );
        } catch (\Throwable $e) {
            Log::error('Password reset email delivery failed: ' . $e->getMessage());

            LsaNotificationService::logPasswordReset(
                $email,
                'failed',
                $e->getMessage(),
                $user?->id,
                $user?->name
            );

            throw ValidationException::withMessages([
                'email' => ['We could not send the password reset email right now. Please contact support or try again shortly.'],
            ]);
        }

        if ($status == Password::RESET_LINK_SENT) {
            $logStatus = config('mail.default') === 'log' ? 'logged' : 'sent';
            LsaNotificationService::logPasswordReset(
                $email,
                $logStatus,
                null,
                $user?->id,
                $user?->name
            );

            return back()->with('status', __($status));
        }

        throw ValidationException::withMessages([
            'email' => [trans($status)],
        ]);
    }
}
