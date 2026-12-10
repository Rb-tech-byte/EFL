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
            'applications' => Application::with([
                'user:id,name,email',
                'program.university',
                'processor:id,name,email,role,signature_path,signature_title',
            ])->latest()->get()
        ]);
    }

    public function show(Application $application)
    {
        $application->load([
            'user',
            'program.university',
            'processor:id,name,email,role,signature_path,signature_title',
        ]);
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

        $actor = $request->user();
        $dataPayload = Application::appendProcessingHistory(
            ['statement' => $request->statement],
            $actor,
            'Created application',
            (string) $request->status
        );

        Application::create([
            'user_id' => $request->user_id,
            'program_id' => $request->program_id,
            'status' => $request->status,
            'notes' => $request->notes,
            'data' => $dataPayload,
            'current_step' => 1,
            'processed_by' => $actor?->id,
            'processed_at' => now(),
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
        $request->validate(array_merge([
            'status' => 'required|string|in:draft,submitted,under_review,accepted,rejected',
            'notes' => 'nullable|string',
            'program_id' => 'nullable|exists:programs,id',
        ], \App\Support\ApplicationDocumentHandler::validationRules(true)));

        $inputData = $request->input('data', []);

        if (!is_array($inputData)) {
            $inputData = [];
        }

        if ($request->has('statement') && !isset($inputData['statement'])) {
            $inputData['statement'] = $request->input('statement');
        }

        $mergedData = \App\Support\ApplicationDocumentHandler::mergeAndStore($request, $application, $inputData);

        $actor = $request->user();
        $mergedData = Application::appendProcessingHistory(
            $mergedData,
            $actor,
            'Processed / updated status to ' . strtoupper(str_replace('_', ' ', (string) $request->status)),
            (string) $request->status
        );

        $updatePayload = [
            'status' => $request->status,
            'notes' => $request->notes,
            'data' => $mergedData,
            'processed_by' => $actor?->id,
            'processed_at' => now(),
        ];

        if ($request->filled('program_id')) {
            $updatePayload['program_id'] = $request->program_id;
        }

        $application->update($updatePayload);

        // Notify student of the updated status (Bell + LSA-branded Email, SMS, & Portal Message)
        \App\Models\SystemNotification::notifyUser(
            $application->user_id,
           'Application Status Updated',
            'Your university admission application #' . $application->id . ' has been updated to ' . strtoupper(str_replace('_', ' ', $request->status)) . '.',
            'application',
            route('dashboard')
        );

        \App\Services\LsaNotificationService::sendApplicationStatusUpdated(
            $application->fresh(['user', 'program.university']),
            (string) $request->status,
            $request->notes,
            auth()->id()
        );

        return redirect()->route('admin.applications.show', $application->id)->with('success', 'Application updated successfully.');
    }

    public function destroy(Application $application)
    {
        $application->delete();
        return redirect()->back()->with('success', 'Application deleted.');
    }
}
