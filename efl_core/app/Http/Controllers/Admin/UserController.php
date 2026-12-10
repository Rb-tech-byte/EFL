<?php

namespace App\Http\Controllers\Admin;

use App\Http\Controllers\Controller;
use App\Models\User;
use App\Support\UserSignatureHandler;
use Illuminate\Http\Request;
use Inertia\Inertia;
use Illuminate\Support\Facades\Hash;
use Illuminate\Validation\Rules;

class UserController extends Controller
{
    public function index()
    {
        return Inertia::render('Admin/Users', [
            'users' => User::latest()->get()
        ]);
    }

    public function store(Request $request)
    {
        $request->validate(array_merge([
            'name' => 'required|string|max:255',
            'email' => 'required|string|email|max:255|unique:' . User::class,
            'password' => ['required', 'confirmed', Rules\Password::defaults()],
            'role' => 'required|string|in:admin,staff,student,author',
        ], UserSignatureHandler::validationRules()));

        $user = User::create([
            'name' => $request->name,
            'email' => $request->email,
            'password' => Hash::make($request->password),
            'role' => $request->role,
        ]);

        if ($user->canProcessApplications()) {
            UserSignatureHandler::apply($request, $user);
        }

        // If role is author, create author profile automatically
        if ($request->role === 'author') {
            \App\Models\Author::create([
                'user_id' => $user->id,
                'status' => 'approved',
                'pen_name' => $user->name,
                'commission_rate' => 30.00,
            ]);
        }

        return redirect()->back()->with('success', 'User created successfully.');
    }

    public function update(Request $request, User $user)
    {
        $request->validate(array_merge([
            'name' => 'required|string|max:255',
            'email' => 'required|string|email|max:255|unique:users,email,' . $user->id,
            'role' => 'required|string|in:admin,staff,student,author',
        ], UserSignatureHandler::validationRules()));

        $oldRole = $user->role;

        $user->update([
            'name' => $request->name,
            'email' => $request->email,
            'role' => $request->role,
        ]);

        if ($user->canProcessApplications()) {
            UserSignatureHandler::apply($request, $user);
        } elseif ($request->boolean('clear_signature')) {
            UserSignatureHandler::clear($user);
        }

        // If changed to author or role is author and profile missing, create one
        if ($request->role === 'author' && !$user->authorProfile()->exists()) {
            \App\Models\Author::create([
                'user_id' => $user->id,
                'status' => 'approved',
                'pen_name' => $user->name,
                'commission_rate' => 30.00,
            ]);
        }

        if ($request->filled('password')) {
            $request->validate([
                'password' => ['confirmed', Rules\Password::defaults()],
            ]);
            $user->update(['password' => Hash::make($request->password)]);
        }

        return redirect()->back()->with('success', 'User updated successfully.');
    }

    public function destroy(User $user)
    {
        $user->delete();
        return redirect()->back()->with('success', 'User deleted successfully.');
    }
}
