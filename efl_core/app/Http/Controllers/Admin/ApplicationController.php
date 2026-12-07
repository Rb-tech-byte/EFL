<?php

namespace App\Http\Controllers\Admin;

use App\Http\Controllers\Controller;
use App\Models\Application;
use Illuminate\Http\Request;
use Inertia\Inertia;

class ApplicationController extends Controller
{
    public function index()
    {
        return Inertia::render('Admin/Applications', [
            'applications' => Application::with(['user:id,name,email', 'program.university'])->latest()->get()
        ]);
    }

    public function show(Application $application)
    {
        $application->load(['user', 'program.university']);
        return Inertia::render('Admin/Applications/Show', [
            'application' => $application
        ]);
    }

    public function create()
    {
        return Inertia::render('Admin/Applications/Create', [
            'users' => \App\Models\User::select('id', 'name', 'email')->get(),
            'programs' => \App\Models\Program::with('university:id,name')->select('id', 'title', 'university_id')->get(),
        ]);
    }

    public function store(Request $request)
    {
        $request->validate([
            'user_id' => 'required|exists:users,id',
            'program_id' => 'required|exists:programs,id',
            'status' => 'required|string',
            'notes' => 'nullable|string',
            'statement' => 'nullable|string',
        ]);

        Application::create([
            'user_id' => $request->user_id,
            'program_id' => $request->program_id,
            'status' => $request->status,
            'notes' => $request->notes,
            'data' => ['statement' => $request->statement],
            'current_step' => 1
        ]);

        return redirect()->route('admin.applications.index')->with('success', 'Application created successfully.');
    }

    public function edit(Application $application)
    {
        return Inertia::render('Admin/Applications/Edit', [
            'application' => $application,
            'users' => \App\Models\User::select('id', 'name', 'email')->get(),
            'programs' => \App\Models\Program::with('university:id,name')->select('id', 'title', 'university_id')->get(),
        ]);
    }

    public function update(Request $request, Application $application)
    {
        $request->validate([
            'status' => 'required|string|in:draft,submitted,under_review,accepted,rejected',
            'notes' => 'nullable|string',
            'program_id' => 'nullable|exists:programs,id',
            'data.passport_file' => 'nullable|file|mimes:pdf,jpg,jpeg,png,webp,doc,docx|max:10240',
            'data.transcript_file' => 'nullable|file|mimes:pdf,jpg,jpeg,png,webp,doc,docx|max:10240',
            'data.english_test_file' => 'nullable|file|mimes:pdf,jpg,jpeg,png,webp,doc,docx|max:10240',
            'passport_file' => 'nullable|file|mimes:pdf,jpg,jpeg,png,webp,doc,docx|max:10240',
            'transcript_file' => 'nullable|file|mimes:pdf,jpg,jpeg,png,webp,doc,docx|max:10240',
            'english_test_file' => 'nullable|file|mimes:pdf,jpg,jpeg,png,webp,doc,docx|max:10240',
        ]);

        $currentData = $application->data ?? [];
        $inputData = $request->input('data', []);

        if (!is_array($inputData)) {
            $inputData = [];
        }

        // Handle File Uploads from Admin
        $fileKeys = ['passport_file', 'transcript_file', 'english_test_file'];
        foreach ($fileKeys as $key) {
            $pathKey = str_replace('_file', '_path', $key);
            if ($request->hasFile("data.{$key}")) {
                $path = $request->file("data.{$key}")->store("applications/{$application->id}", 'public');
                $inputData[$pathKey] = '/storage/' . $path;
            } elseif ($request->hasFile($key)) {
                $path = $request->file($key)->store("applications/{$application->id}", 'public');
                $inputData[$pathKey] = '/storage/' . $path;
            } else {
                if (isset($inputData[$pathKey]) && empty($inputData[$pathKey]) && !empty($currentData[$pathKey])) {
                    unset($inputData[$pathKey]);
                }
            }
            unset($inputData[$key]);
        }

        if ($request->has('statement') && !isset($inputData['statement'])) {
            $inputData['statement'] = $request->input('statement');
        }

        $mergedData = array_merge($currentData, $inputData);

        $updatePayload = [
            'status' => $request->status,
            'notes' => $request->notes,
            'data' => $mergedData,
        ];

        if ($request->filled('program_id')) {
            $updatePayload['program_id'] = $request->program_id;
        }

        $application->update($updatePayload);

        // Notify student of the updated status
        \App\Models\SystemNotification::notifyUser(
            $application->user_id,
            'Application Status Updated 🔔',
            'Your university admission application #' . $application->id . ' has been updated to ' . strtoupper(str_replace('_', ' ', $request->status)) . '.',
            'application',
            route('dashboard')
        );

        return redirect()->route('admin.applications.show', $application->id)->with('success', 'Application updated successfully.');
    }

    public function destroy(Application $application)
    {
        $application->delete();
        return redirect()->back()->with('success', 'Application deleted.');
    }
}
