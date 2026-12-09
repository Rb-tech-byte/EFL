<?php

namespace App\Support;

use App\Models\Application;
use Illuminate\Http\Request;
use Illuminate\Support\Facades\Storage;
use Illuminate\Support\Str;

class ApplicationDocumentHandler
{
    public const CORE_FILE_KEYS = [
        'passport_file' => 'passport_path',
        'transcript_file' => 'transcript_path',
        'english_test_file' => 'english_test_path',
        'passport_photo_file' => 'passport_photo_path',
    ];

    /**
     * Validation rules for application document uploads (student & admin).
     */
    public static function validationRules(bool $includeRootAliases = false): array
    {
        $rules = [
            'data.passport_file' => 'nullable|file|mimes:pdf,jpg,jpeg,png,webp,doc,docx|max:10240',
            'data.transcript_file' => 'nullable|file|mimes:pdf,jpg,jpeg,png,webp,doc,docx|max:10240',
            'data.english_test_file' => 'nullable|file|mimes:pdf,jpg,jpeg,png,webp,doc,docx|max:10240',
            'data.passport_photo_file' => 'nullable|file|mimes:jpg,jpeg,png,webp|max:5120',
            'data.remove_passport_photo' => 'nullable|boolean',
            'data.additional_files' => 'nullable|array|max:15',
            'data.additional_files.*' => 'file|mimes:pdf,jpg,jpeg,png,webp,doc,docx|max:10240',
            'data.additional_file_labels' => 'nullable|array',
            'data.additional_file_labels.*' => 'nullable|string|max:150',
            'data.removed_additional_documents' => 'nullable|array',
            'data.removed_additional_documents.*' => 'string|max:500',
            'data.course' => 'nullable|string|max:255',
            'data.custom_course' => 'nullable|string|max:255',
        ];

        if ($includeRootAliases) {
            $rules['passport_file'] = 'nullable|file|mimes:pdf,jpg,jpeg,png,webp,doc,docx|max:10240';
            $rules['transcript_file'] = 'nullable|file|mimes:pdf,jpg,jpeg,png,webp,doc,docx|max:10240';
            $rules['english_test_file'] = 'nullable|file|mimes:pdf,jpg,jpeg,png,webp,doc,docx|max:10240';
            $rules['passport_photo_file'] = 'nullable|file|mimes:jpg,jpeg,png,webp|max:5120';
        }

        return $rules;
    }

    /**
     * Resolve "Other" / "Other Programs" course selection with a custom course string.
     */
    public static function resolveCourse(?string $course, ?string $customCourse): ?string
    {
        $selected = trim((string) $course);
        $custom = trim((string) $customCourse);

        if (in_array($selected, ['Other', 'Other Programs'], true) && $custom !== '') {
            return $custom;
        }

        if ($selected === '' && $custom !== '') {
            return $custom;
        }

        return $selected !== '' ? $selected : null;
    }

    /**
     * Merge application data JSON and process single + multi-file document uploads.
     */
    public static function mergeAndStore(Request $request, Application $application, array $inputData): array
    {
        $currentData = is_array($application->data) ? $application->data : [];

        // Normalize custom course if provided
        if (array_key_exists('course', $inputData) || array_key_exists('custom_course', $inputData)) {
            $resolved = self::resolveCourse(
                $inputData['course'] ?? ($currentData['course'] ?? null),
                $inputData['custom_course'] ?? null
            );
            if ($resolved !== null) {
                $inputData['course'] = $resolved;
            }
        }

        // 1. Handle core single-file slots (Passport, Transcripts, English Test, Optional Passport Photo)
        foreach (self::CORE_FILE_KEYS as $fileKey => $pathKey) {
            $uploaded = $request->file("data.{$fileKey}") ?? $request->file($fileKey);

            if ($uploaded) {
                $stored = $uploaded->store("applications/{$application->id}", 'public');
                $inputData[$pathKey] = '/storage/' . $stored;
            } else {
                // Allow explicit removal of optional passport-size photo
                if ($fileKey === 'passport_photo_file' && filter_var($inputData['remove_passport_photo'] ?? false, FILTER_VALIDATE_BOOLEAN)) {
                    self::deleteStoredApplicationFile($currentData[$pathKey] ?? null, $application->id);
                    $inputData[$pathKey] = '';
                } elseif (isset($inputData[$pathKey]) && empty($inputData[$pathKey]) && !empty($currentData[$pathKey])) {
                    // Preserve existing saved path if no replacement file was uploaded
                    unset($inputData[$pathKey]);
                }
            }

            unset($inputData[$fileKey]);
        }

        unset($inputData['remove_passport_photo']);

        // 2. Handle multiple additional document attachments
        $existingAdditional = is_array($currentData['additional_documents'] ?? null)
            ? array_values($currentData['additional_documents'])
            : [];

        $removedKeys = $inputData['removed_additional_documents'] ?? [];
        if (is_array($removedKeys) && count($removedKeys) > 0) {
            $removedLookup = array_flip(array_map('strval', $removedKeys));
            $kept = [];

            foreach ($existingAdditional as $doc) {
                if (!is_array($doc)) {
                    continue;
                }
                $docId = (string) ($doc['id'] ?? '');
                $docPath = (string) ($doc['path'] ?? '');

                if (($docId !== '' && isset($removedLookup[$docId])) || ($docPath !== '' && isset($removedLookup[$docPath]))) {
                    self::deleteStoredApplicationFile($docPath, $application->id);
                    continue;
                }

                $kept[] = $doc;
            }

            $existingAdditional = $kept;
        }

        $newAdditionalFiles = $request->file('data.additional_files') ?? $request->file('additional_files') ?? [];
        $newLabels = $request->input('data.additional_file_labels', $request->input('additional_file_labels', []));

        if (!is_array($newAdditionalFiles)) {
            $newAdditionalFiles = $newAdditionalFiles ? [$newAdditionalFiles] : [];
        }

        foreach ($newAdditionalFiles as $index => $file) {
            if (!$file || !$file->isValid()) {
                continue;
            }

            $stored = $file->store("applications/{$application->id}/attachments", 'public');
            $originalName = $file->getClientOriginalName();
            $label = trim((string) ($newLabels[$index] ?? ''));
            if ($label === '') {
                $label = pathinfo($originalName, PATHINFO_FILENAME) ?: 'Supporting Document';
            }

            $existingAdditional[] = [
                'id' => (string) Str::uuid(),
                'label' => $label,
                'original_name' => $originalName,
                'path' => '/storage/' . $stored,
                'size' => $file->getSize(),
                'uploaded_at' => now()->toIso8601String(),
            ];
        }

        // Remove transient upload fields before persisting JSON
        unset(
            $inputData['additional_files'],
            $inputData['additional_file_labels'],
            $inputData['removed_additional_documents'],
            $inputData['additional_documents']
        );

        $merged = array_merge($currentData, $inputData);
        $merged['additional_documents'] = array_values($existingAdditional);

        return $merged;
    }

    private static function deleteStoredApplicationFile(?string $publicPath, int $applicationId): void
    {
        if (!$publicPath) {
            return;
        }

        $relative = ltrim(preg_replace('#^/storage/#', '', $publicPath), '/');
        if (str_starts_with($relative, "applications/{$applicationId}/") && Storage::disk('public')->exists($relative)) {
            Storage::disk('public')->delete($relative);
        }
    }
}

