<?php

namespace App\Http\Controllers;

use App\Models\Application;
use App\Models\Appointment;
use App\Models\Event;
use App\Models\Payment;
use App\Models\Program;
use App\Models\SystemNotification;
use App\Models\Task;
use App\Models\University;
use App\Models\User;
use App\Services\LsaNotificationService;
use App\Support\ApplicationDocumentHandler;
use Illuminate\Http\Request;
use Illuminate\Support\Facades\Auth;
use Illuminate\Support\Facades\Hash;
use Illuminate\Support\Str;
use Inertia\Inertia;

class StaffController extends Controller
{
    public function applications()
    {
        $applications = Application::with([
            'user:id,name,email',
            'program.university',
            'processor:id,name,email,role,signature_path,signature_title',
        ])
            ->latest()
            ->get();

        return Inertia::render('Staff/Applications', [
            'applications' => $applications,
        ]);
    }

    /**
     * Counsellor read-only Application Preview (supports Print & Save PDF — NO Edit).
     */
    public function showApplication(Application $application)
    {
        $application->load([
            'user',
            'program.university',
            'processor:id,name,email,role,signature_path,signature_title',
        ]);

        return Inertia::render('Staff/Applications/Show', [
            'application' => $application,
        ]);
    }

    /**
     * Counsellor Add New Application form (Add only — cannot edit existing applications).
     */
    public function createApplication()
    {
        return Inertia::render('Staff/Applications/Create', [
            'students' => User::where('role', 'student')->orderBy('name')->get(['id', 'name', 'email']),
            'programs' => Program::with('university:id,name')->orderBy('title')->get(['id', 'title', 'university_id', 'level']),
        ]);
    }

    /**
     * Store a new application created by a Counsellor on behalf of a student.
     */
    public function storeApplication(Request $request)
    {
        $request->validate(array_merge([
            'student_mode' => 'nullable|in:existing,new',
            'user_id' => 'nullable|exists:users,id|required_if:student_mode,existing',
            'new_student_name' => 'nullable|string|max:255|required_if:student_mode,new',
            'new_student_email' => 'nullable|email|max:255|required_if:student_mode,new',
            'program_id' => 'nullable|exists:programs,id',
            'custom_course' => 'nullable|string|max:255',
            'entry_level' => 'nullable|string|max:255',
            'intake_date' => 'nullable|string|max:255',
            'phone' => 'nullable|string|max:50',
            'nationality' => 'nullable|string|max:255',
            'statement' => 'nullable|string',
            'notes' => 'nullable|string',
        ], ApplicationDocumentHandler::validationRules(true)));

        $studentMode = $request->input('student_mode', 'existing');
        if ($studentMode === 'new') {
            $existing = User::where('email', $request->input('new_student_email'))->first();
            if ($existing) {
                $student = $existing;
            } else {
                $student = User::create([
                    'name' => trim((string) $request->input('new_student_name')),
                    'email' => strtolower(trim((string) $request->input('new_student_email'))),
                    'password' => Hash::make(Str::random(24)),
                    'role' => 'student',
                ]);
                LsaNotificationService::sendWelcome($student, $request->input('custom_course'), $request->input('phone'));
            }
        } else {
            $student = User::findOrFail($request->input('user_id'));
        }

        if (! $request->filled('program_id') && ! $request->filled('custom_course')) {
            return back()->withErrors([
                'program_id' => 'Please select a partner program or enter a custom course name.',
            ]);
        }

        $nameParts = preg_split('/\s+/', trim($student->name)) ?: [$student->name];
        $initialData = array_filter([
            'first_name' => $nameParts[0] ?? $student->name,
            'last_name' => count($nameParts) > 1 ? implode(' ', array_slice($nameParts, 1)) : '',
            'email' => $student->email,
            'phone' => trim((string) $request->input('phone', '')),
            'nationality' => trim((string) $request->input('nationality', '')),
            'entry_level' => trim((string) $request->input('entry_level', '')),
            'course' => trim((string) $request->input('custom_course', '')),
            'custom_course' => trim((string) $request->input('custom_course', '')),
            'intake_date' => trim((string) $request->input('intake_date', '')),
            'statement' => trim((string) $request->input('statement', '')),
            'created_by_counsellor' => Auth::user()?->name,
        ], fn ($v) => $v !== null && $v !== '');

        $actor = Auth::user();
        $initialData = Application::appendProcessingHistory(
            $initialData,
            $actor,
            'Submitted application on behalf of student',
            'submitted'
        );

        $application = Application::create([
            'user_id' => $student->id,
            'program_id' => $request->filled('program_id') ? $request->input('program_id') : null,
            'status' => 'submitted',
            'submitted_at' => now(),
            'notes' => $request->input('notes'),
            'data' => $initialData,
            'current_step' => 4,
            'processed_by' => $actor?->id,
            'processed_at' => now(),
        ]);

        // Handle any uploaded passport/transcript/English/photo/additional documents
        $mergedData = ApplicationDocumentHandler::mergeAndStore($request, $application, $initialData);
        $application->update(['data' => $mergedData]);

        SystemNotification::notifyUser(
            $student->id,
            'Application Submitted by Counsellor',
            'Your admission application #' . $application->id . ' was submitted on your behalf by Counsellor ' . (Auth::user()?->name ?? 'LSA') . '.',
            'application',
            route('dashboard'),
            Auth::id()
        );

        SystemNotification::notifyStaffAndAdmins(
            'New Application Added by Counsellor',
            'Counsellor ' . (Auth::user()?->name ?? 'Counsellor') . ' submitted application #' . $application->id . ' for ' . $student->name . '.',
            'application',
            route('admin.applications.show', $application->id),
            Auth::id()
        );

        LsaNotificationService::sendApplicationSubmitted($application);

        return redirect()->route('staff.applications.show', $application->id)
            ->with('success', 'Application created successfully. You can now preview, print, or save it as PDF.');
    }

    /**
     * Counsellor Universities view (View & Add New University).
     */
    public function universities()
    {
        return Inertia::render('Staff/Universities', [
            'universities' => University::latest()->get(),
        ]);
    }

    /**
     * Allow Counsellor to add a new Partner University.
     */
    public function storeUniversity(Request $request)
    {
        $validated = $request->validate([
            'name' => 'required|string|max:255',
            'country' => 'required|string|max:255',
            'ranking' => 'nullable|string|max:255',
            'student_count' => 'nullable|string|max:255',
            'website' => 'nullable|string|max:255',
            'university_type' => 'nullable|string|max:255',
            'description' => 'nullable|string',
            'logo' => 'nullable|string',
            'logo_file' => 'nullable|image|max:4096',
            'hero_image' => 'nullable|string',
            'hero_image_file' => 'nullable|image|max:5120',
            'video_url' => 'nullable|string|max:500',
        ]);

        $logoUrl = $validated['logo'] ?? null;
        if ($request->hasFile('logo_file')) {
            $path = $request->file('logo_file')->store('universities/logos', 'public');
            $logoUrl = '/storage/' . $path;
        }

        $heroUrl = $validated['hero_image'] ?? null;
        if ($request->hasFile('hero_image_file')) {
            $path = $request->file('hero_image_file')->store('universities/heroes', 'public');
            $heroUrl = '/storage/' . $path;
        }

        $slug = Str::slug($validated['name']);
        if (University::where('slug', $slug)->exists()) {
            $slug .= '-' . Str::lower(Str::random(4));
        }

        $university = University::create([
            'name' => $validated['name'],
            'slug' => $slug,
            'country' => $validated['country'],
            'ranking' => $validated['ranking'] ?? null,
            'student_count' => $validated['student_count'] ?? null,
            'website' => $validated['website'] ?? null,
            'university_type' => $validated['university_type'] ?? 'Public University',
            'description' => $validated['description'] ?? null,
            'logo' => $logoUrl,
            'hero_image' => $heroUrl,
            'video_url' => $validated['video_url'] ?? null,
        ]);

        SystemNotification::notifyStaffAndAdmins(
            'New University Added',
            'Counsellor ' . (Auth::user()?->name ?? 'Counsellor') . ' added partner university: ' . $university->name . ' (' . $university->country . ').',
            'system',
            route('admin.universities.index'),
            Auth::id()
        );

        return back()->with('success', 'University added successfully.');
    }

    public function tasks()
    {
        $tasks = Task::where('user_id', Auth::id())
            ->latest()
            ->paginate(15);

        return Inertia::render('Staff/Tasks', [
            'tasks' => $tasks,
        ]);
    }

    public function toggleTask(Task $task)
    {
        if ($task->user_id !== Auth::id() && Auth::user()?->role !== 'admin') {
            abort(403);
        }

        $task->update([
            'status' => $task->status === 'completed' ? 'pending' : 'completed',
        ]);

        return back()->with('success', 'Task status updated.');
    }

    /**
     * Counsellor Appointments (sees assigned & unassigned bookings + can book on behalf of any student).
     */
    public function appointments()
    {
        $appointments = Appointment::with(['user:id,name,email', 'consultant:id,name'])
            ->where(function ($q) {
                $q->where('consultant_id', Auth::id())
                    ->orWhereNull('consultant_id');
            })
            ->latest()
            ->get();

        $students = User::where('role', 'student')->orderBy('name')->get(['id', 'name', 'email']);
        $counsellors = User::whereIn('role', ['staff', 'admin'])->orderBy('name')->get(['id', 'name', 'role']);
        $universities = University::orderBy('name')->get(['id', 'name']);

        return Inertia::render('Staff/Appointments', [
            'appointments' => $appointments,
            'students' => $students,
            'counsellors' => $counsellors,
            'universities' => $universities,
        ]);
    }

    /**
     * Book a consultation appointment on behalf of a student.
     */
    public function storeAppointment(Request $request)
    {
        $validated = $request->validate([
            'user_id' => 'required|exists:users,id',
            'consultant_id' => 'nullable|exists:users,id',
            'date' => 'required|date',
            'time' => 'required|string|max:50',
            'type' => 'required|string|max:50',
            'topic' => 'required|string|max:255',
            'phone' => 'nullable|string|max:50',
            'university_name' => 'nullable|string|max:255',
            'communication_channel' => 'nullable|string|max:50',
            'meeting_link' => 'nullable|string|max:500',
            'notes' => 'nullable|string',
            'status' => 'nullable|string|in:pending,confirmed,completed,cancelled',
        ]);

        $validated['consultant_id'] = ! empty($validated['consultant_id']) ? $validated['consultant_id'] : Auth::id();
        $validated['status'] = ! empty($validated['status']) ? $validated['status'] : 'confirmed';
        $validated['communication_channel'] = ! empty($validated['communication_channel']) ? $validated['communication_channel'] : 'Zoom';

        $appointment = Appointment::create($validated);
        $student = User::find($validated['user_id']);

        SystemNotification::notifyUser(
            (int) $validated['user_id'],
            'Consultation Booked for You',
            'Counsellor ' . (Auth::user()?->name ?? 'LSA') . ' booked your ' . $validated['topic'] . ' consultation on ' . $validated['date'] . ' at ' . $validated['time'] . '.',
            'appointment',
            route('student.appointments'),
            Auth::id()
        );

        SystemNotification::notifyStaffAndAdmins(
            'New Counsellor Appointment Booked',
            'Counsellor ' . (Auth::user()?->name ?? 'Counsellor') . ' scheduled a ' . $validated['topic'] . ' session for ' . ($student?->name ?? 'Student') . ' on ' . $validated['date'] . ' at ' . $validated['time'] . '.',
            'appointment',
            route('staff.appointments'),
            Auth::id()
        );

        LsaNotificationService::sendAppointmentNotification($appointment, (string) $appointment->status, Auth::id());

        return back()->with('success', 'Appointment booked on behalf of ' . ($student?->name ?? 'student') . ' successfully.');
    }

    public function payments()
    {
        $payments = Payment::with('user')->latest()->paginate(10);
        return Inertia::render('Staff/Payments', ['payments' => $payments]);
    }

    public function events()
    {
        $events = Event::latest()->paginate(10);
        return Inertia::render('Staff/Events', ['events' => $events]);
    }

    public function blog()
    {
        $posts = \App\Models\Post::with('author')->latest()->paginate(10);
        return Inertia::render('Staff/Blog', ['posts' => $posts]);
    }
}
