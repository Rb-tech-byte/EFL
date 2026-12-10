<?php

namespace App\Http\Controllers;

use App\Http\Requests\ProfileUpdateRequest;
use App\Support\UserSignatureHandler;
use Illuminate\Contracts\Auth\MustVerifyEmail;
use Illuminate\Http\RedirectResponse;
use Illuminate\Http\Request;
use Illuminate\Support\Facades\Auth;
use Illuminate\Support\Facades\Redirect;
use Inertia\Inertia;
use Inertia\Response;

class ProfileController extends Controller
{
    /**
     * Display the user's profile form.
     */
    public function edit(Request $request): Response
    {
        return Inertia::render('Profile/Edit', [
            'mustVerifyEmail' => $request->user() instanceof MustVerifyEmail,
            'status' => session('status'),
        ]);
    }

    /**
     * Update the user's profile information.
     */
    public function update(ProfileUpdateRequest $request): RedirectResponse
    {
        $request->user()->fill($request->validated());

        if ($request->user()->isDirty('email')) {
            $request->user()->email_verified_at = null;
        }

        $request->user()->save();

        return Redirect::route('profile.edit');
    }

    /**
     * Upload or draw the authenticated Admin/Counsellor's personal signature.
     */
    public function updateSignature(Request $request): RedirectResponse
    {
        $user = $request->user();

        if (! $user || ! $user->canProcessApplications()) {
            abort(403, 'Only Admins and Counsellors can configure an official application signature.');
        }

        $request->validate(UserSignatureHandler::validationRules());

        UserSignatureHandler::apply($request, $user);

        return Redirect::route('profile.edit')->with('success', 'Official signature settings saved successfully.');
    }

    /**
     * Remove the authenticated Admin/Counsellor's personal signature image.
     */
    public function destroySignature(Request $request): RedirectResponse
    {
        $user = $request->user();

        if (! $user || ! $user->canProcessApplications()) {
            abort(403, 'Only Admins and Counsellors can manage an official application signature.');
        }

        UserSignatureHandler::clear($user);

        return Redirect::route('profile.edit')->with('success', 'Signature image removed.');
    }

    /**
     * Delete the user's account.
     */
    public function destroy(Request $request): RedirectResponse
    {
        if ($request->user()->role !== 'admin') {
            abort(403, 'Only administrators are authorized to delete user accounts.');
        }

        $request->validate([
            'password' => ['required', 'current_password'],
        ]);

        $user = $request->user();

        Auth::logout();

        $user->delete();

        $request->session()->invalidate();
        $request->session()->regenerateToken();

        return Redirect::to('/');
    }
}
