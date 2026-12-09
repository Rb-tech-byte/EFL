<?php

namespace App\Http\Controllers\Auth;

use App\Http\Controllers\Controller;
use App\Models\User;
use Illuminate\Auth\Events\Registered;
use Illuminate\Http\RedirectResponse;
use Illuminate\Http\Request;
use Illuminate\Support\Facades\Auth;
use Illuminate\Support\Facades\Hash;
use Illuminate\Validation\Rules;
use Inertia\Inertia;
use Inertia\Response;

class RegisteredUserController extends Controller
{
    /**
     * Display the registration view.
     */
    public function create(): Response
    {
        return Inertia::render('Auth/Register');
    }

    /**
     * Handle an incoming registration request.
     *
     * @throws \Illuminate\Validation\ValidationException
     */
    public function store(Request $request): RedirectResponse
    {
        $request->validate([
            'name' => 'required|string|max:255',
            'email' => 'required|string|lowercase|email|max:255|unique:'.User::class,
            'password' => ['required', 'confirmed', Rules\Password::defaults()],
            'phone' => 'nullable|string|max:50',
            'entry_level' => 'nullable|string|max:255',
            'course' => 'nullable|string|max:255',
            'custom_course' => 'nullable|string|max:255|required_if:course,Other|required_if:course,Other Programs',
        ]);

        $user = User::create([
            'name' => $request->name,
            'email' => $request->email,
            'password' => Hash::make($request->password),
            'role' => 'student',
        ]);

        event(new Registered($user));

        Auth::login($user);

        $resolvedCourse = \App\Support\ApplicationDocumentHandler::resolveCourse(
            $request->input('course'),
            $request->input('custom_course')
        );

        // Send LSA-branded Welcome Email, optional SMS, and Welcome Portal Message
        \App\Services\LsaNotificationService::sendWelcome(
            $user,
            $resolvedCourse,
            $request->input('phone')
        );

        if ($resolvedCourse !== null || $request->filled('entry_level')) {
            $nameParts = preg_split('/\s+/', trim($user->name)) ?: [$user->name];
            $firstName = $nameParts[0] ?? $user->name;
            $lastName = count($nameParts) > 1 ? implode(' ', array_slice($nameParts, 1)) : '';

            $application = \App\Models\Application::create([
                'user_id' => $user->id,
                'program_id' => null,
                'status' => 'draft',
                'current_step' => 1,
                'data' => array_filter([
                    'first_name' => $firstName,
                    'last_name' => $lastName,
                    'email' => $user->email,
                    'phone' => trim((string) $request->input('phone', '')),
                    'entry_level' => trim((string) $request->input('entry_level', '')),
                    'course' => $resolvedCourse,
                    'custom_course' => trim((string) $request->input('custom_course', '')),
                ], fn ($val) => $val !== null && $val !== ''),
            ]);

            return redirect(route('application.edit', $application->id, absolute: false));
        }

        return redirect(route('dashboard', absolute: false));
    }
}
