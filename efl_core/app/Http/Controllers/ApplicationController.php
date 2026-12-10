<?php

namespace App\Http\Controllers;

use App\Models\Application;
use App\Models\Program;
use Illuminate\Http\Request;
use Inertia\Inertia;
use Illuminate\Support\Facades\Auth;

class ApplicationController extends Controller
{
    public function create(Request $request)
    {
        $programId = $request->query('program_id');

        if (!$programId) {
            return redirect()->route('programs.index')->with('error', 'Please select a program first.');
        }

        $program = Program::with('university')->findOrFail($programId);

        // Find existing application for this program
        $application = Application::where('user_id', Auth::id())
            ->where('program_id', $programId)
            ->latest()
            ->first();

        if (!$application) {
            $user = Auth::user();

            // Initialize with user data if available
            $initialData = [
                'first_name' => $user->name,
                'email' => $user->email,
                'phone' => '',
            ];

            $application = Application::create([
                'user_id' => Auth::id(),
                'program_id' => $programId,
                'status' => 'draft',
                'data' => $initialData,
                'current_step' => 1
            ]);
        }

        $application->load('processor:id,name,email,role,signature_path,signature_title');

        return Inertia::render('Application/Apply', [
            'program' => $program,
            'application' => $application
        ]);
    }

    public function edit(Application $application)
    {
        if ($application->user_id !== Auth::id() && Auth::user()?->role !== 'admin') {
            abort(403);
        }

        $application->load('processor:id,name,email,role,signature_path,signature_title');

        $program = $application->program;
        if (!$program) {
            $program = new Program([
                'title' => $application->data['course'] ?? $application->data['entry_level'] ?? 'Quick Application',
            ]);
            $program->setRelation('university', new \App\Models\University([
                'name' => isset($application->data['country_of_residence']) ? 'LSA Direct (' . $application->data['country_of_residence'] . ')' : 'Liberty Study Abroad',
            ]));
        }

        return Inertia::render('Application/Apply', [
            'program' => $program,
            'application' => $application
        ]);
    }

    public function update(Request $request, Application $application)
    {
        // Ensure user owns application
        if ($application->user_id !== Auth::id()) {
            abort(403);
        }

        $request->validate(array_merge([
            'current_step' => 'nullable|integer|min:1|max:10',
            'data' => 'nullable|array',
        ], \App\Support\ApplicationDocumentHandler::validationRules()));

        $inputData = $request->input('data', []);
        if (!is_array($inputData)) {
            $inputData = [];
        }

        $mergedData = \App\Support\ApplicationDocumentHandler::mergeAndStore($request, $application, $inputData);

        $application->update([
            'data' => $mergedData,
            'current_step' => $request->input('current_step', $application->current_step),
        ]);

        // Check top level or data level?
        // Use boolean input specifically
        // $request->input('data.submit') might be where it is

        // Check submission in data or root
        $isSubmit = $request->input('data.submit') || $request->boolean('submit');

        if ($isSubmit) {
            $application->update([
                'status' => 'submitted',
                'submitted_at' => now(),
            ]);

            // 1. Notify the Student
            \App\Models\SystemNotification::notifyUser(
                $application->user_id,
               'Application Submitted',
                'Your admission application #' . $application->id . ' has been submitted and is under verification.',
                'application',
                route('dashboard')
            );

            // 2. Notify Staff and Admin
            \App\Models\SystemNotification::notifyStaffAndAdmins(
               'New Application Dossier',
                'Student ' . (Auth::user()?->name ?? 'Applicant') . ' submitted application #' . $application->id . ' for admissions review.',
                'application',
                route('admin.applications.show', $application->id),
                Auth::id()
            );

            // 3. Send LSA-branded Email & SMS notifications
            \App\Services\LsaNotificationService::sendApplicationSubmitted($application);

            return redirect()->route('dashboard')->with('success', 'Application Submitted Successfully!');
        }

        return redirect()->back();
    }
}
