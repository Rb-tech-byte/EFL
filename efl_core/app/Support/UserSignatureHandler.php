<?php

namespace App\Support;

use App\Models\User;
use Illuminate\Http\Request;
use Illuminate\Support\Facades\Storage;
use Illuminate\Support\Str;
use Illuminate\Validation\ValidationException;

class UserSignatureHandler
{
    public static function validationRules(): array
    {
        return [
            'signature_file' => 'nullable|file|mimes:png,jpg,jpeg,webp,svg|max:2048',
            'signature_data' => 'nullable|string|max:2800000',
            'signature_title' => 'nullable|string|max:150',
            'clear_signature' => 'nullable|boolean',
        ];
    }

    /**
     * Apply signature upload, drawn canvas PNG, title update, or removal to a user.
     */
    public static function apply(Request $request, User $user): void
    {
        $updates = [];

        if ($request->has('signature_title')) {
            $title = trim((string) $request->input('signature_title', ''));
            $updates['signature_title'] = $title !== '' ? $title : null;
        }

        if ($request->boolean('clear_signature')) {
            self::deleteFile($user->signature_path);
            $updates['signature_path'] = null;
        } elseif ($request->hasFile('signature_file')) {
            self::deleteFile($user->signature_path);
            $path = $request->file('signature_file')->store('signatures', 'public');
            $updates['signature_path'] = '/storage/' . ltrim($path, '/');
        } elseif ($request->filled('signature_data')) {
            $raw = trim((string) $request->input('signature_data'));
            if (! preg_match('/^data:image\/png;base64,([A-Za-z0-9+\/=\r\n]+)$/', $raw, $matches)) {
                throw ValidationException::withMessages([
                    'signature_data' => 'Invalid drawn signature image format. Please draw again or upload a PNG/JPG file.',
                ]);
            }

            $binary = base64_decode($matches[1], true);
            if ($binary === false || strlen($binary) > 2 * 1024 * 1024 || substr($binary, 0, 8) !== "\x89PNG\r\n\x1a\n") {
                throw ValidationException::withMessages([
                    'signature_data' => 'Drawn signature data is invalid or exceeds 2MB.',
                ]);
            }

            self::deleteFile($user->signature_path);
            $filename = 'signatures/user_' . $user->id . '_' . Str::lower(Str::random(12)) . '.png';
            Storage::disk('public')->put($filename, $binary);
            $updates['signature_path'] = '/storage/' . $filename;
        }

        if (! empty($updates)) {
            $user->update($updates);
        }
    }

    public static function clear(User $user): void
    {
        self::deleteFile($user->signature_path);
        $user->update(['signature_path' => null]);
    }

    protected static function deleteFile(?string $signaturePath): void
    {
        if (empty($signaturePath)) {
            return;
        }

        $relative = ltrim(preg_replace('#^/storage/#', '', $signaturePath) ?? '', '/');
        if ($relative !== '' && str_starts_with($relative, 'signatures/')) {
            Storage::disk('public')->delete($relative);
        }
    }
}

