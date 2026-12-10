<?php

namespace App\Http\Controllers;

use Illuminate\Http\Request;
use Inertia\Inertia;
use Illuminate\Support\Facades\Auth;
use App\Models\Application;
use App\Models\University;

class StudentController extends Controller
{
    public function applications()
    {
        /** @var \App\Models\User $user */
        $user = Auth::user();
        $applications = $user->applications()
            ->with(['program.university', 'processor:id,name,email,role,signature_path,signature_title'])
            ->latest()
            ->get()
            ->map(function ($app) {
                return [
                    'id' => $app->id,
                    'university' => $app->program?->university?->name ?? ($app->data['country_of_residence'] ? 'LSA Direct (' . $app->data['country_of_residence'] . ')' : 'Direct Application'),
                    'university_logo' => $app->program?->university?->logo_url ?? null,
                    'program' => $app->program?->title ?? ($app->data['course'] ?? $app->data['entry_level'] ?? 'Quick Application'),
                    'program_id' => $app->program_id,
                    'status' => $app->status,
                    'status_label' => ucfirst(str_replace('_', ' ', $app->status)),
                    'date' => $app->created_at ? $app->created_at->format('M d, Y') : '',
                    'processed_at' => $app->processed_at?->toIso8601String(),
                    'processor' => $app->processor ? [
                        'id' => $app->processor->id,
                        'name' => $app->processor->name,
                        'role' => $app->processor->role,
                        'signature_url' => $app->processor->signature_url,
                        'signature_title' => $app->processor->defaultSignatoryTitle(),
                    ] : null,
                    'data' => $app->data,
                ];
            });

        return Inertia::render('Student/Applications', [
            'applications' => $applications
        ]);
    }

    public function universities(Request $request)
    {
        $query = University::query();

        if ($request->has('search')) {
            $search = $request->input('search');
            $query->where('name', 'like', "%{$search}%")
                ->orWhere('country', 'like', "%{$search}%");
        }

        $universities = $query->latest()->paginate(12)->through(function ($uni) {
            return [
                'id' => $uni->id,
                'name' => $uni->name,
                'slug' => $uni->slug ?? $uni->id,
                'location' => $uni->country,
                'logo' => $uni->logo_url,
                'programs_count' => $uni->programs()->count(),
            ];
        });

        return Inertia::render('Student/Universities', [
            'universities' => $universities,
            'filters' => $request->only(['search']),
        ]);
    }

    public function appointments()
    {
        $appointments = \App\Models\Appointment::with('consultant')
            ->where('user_id', Auth::id())
            ->latest()
            ->paginate(10);

        // Get available consultants
        $consultants = \App\Models\User::whereIn('role', ['admin', 'staff'])->get(['id', 'name']);

        return Inertia::render('Student/Appointments', [
            'appointments' => $appointments,
            'consultants' => $consultants
        ]);
    }

    public function storeAppointment(Request $request)
    {
        $validated = $request->validate([
            'consultant_id' => 'nullable|exists:users,id',
            'date' => 'required|date|after_or_equal:today',
            'time' => 'required',
            'type' => 'required|string',
            'notes' => 'nullable|string',
        ]);

        $appointment = new \App\Models\Appointment($validated);
        $appointment->user_id = Auth::id();
        $appointment->status = 'pending';
        $appointment->save();

        // Notify Counsellors & Admins via bell notification
        \App\Models\SystemNotification::notifyStaffAndAdmins(
            'New Student Appointment Request',
            'Student ' . (Auth::user()?->name ?? 'Student') . ' requested a ' . $appointment->type . ' consultation on ' . $appointment->date . ' at ' . $appointment->time . '.',
            'appointment',
            route('staff.appointments'),
            Auth::id()
        );

        // Send LSA-branded Email/SMS/Portal notifications to Student & Counsellor
        \App\Services\LsaNotificationService::sendAppointmentNotification($appointment, 'booked', Auth::id());

        return back()->with('success', 'Appointment requested successfully');
    }

    public function blog()
    {
        $posts = \App\Models\Post::with('author')
            ->where('status', 'published')
            ->latest()
            ->paginate(12);

        return Inertia::render('Student/Blog', ['posts' => $posts]);
    }

    public function events()
    {
        $userId = Auth::id();
        $registeredEventIds = \Illuminate\Support\Facades\DB::table('event_registrations')
            ->where('user_id', $userId)
            ->pluck('event_id')
            ->toArray();

        $events = \App\Models\Event::where('is_public', true)
            ->latest('start_time')
            ->paginate(12)
            ->through(function ($event) use ($registeredEventIds) {
                return [
                    'id' => $event->id,
                    'title' => $event->title,
                    'slug' => $event->slug,
                    'description' => $event->description,
                    'start_time' => $event->start_time,
                    'end_time' => $event->end_time,
                    'location' => $event->location,
                    'type' => $event->type,
                    'link' => $event->link,
                    'is_registered' => in_array($event->id, $registeredEventIds),
                ];
            });

        return Inertia::render('Student/Events', [
            'events' => $events,
            'myRegistrationsCount' => count($registeredEventIds),
        ]);
    }

    public function registerEvent(Request $request, \App\Models\Event $event)
    {
        $userId = Auth::id();
        \Illuminate\Support\Facades\DB::table('event_registrations')->updateOrInsert(
            ['event_id' => $event->id, 'user_id' => $userId],
            ['status' => 'registered', 'updated_at' => now(), 'created_at' => now()]
        );

        // Notify the Student
        \App\Models\SystemNotification::notifyUser(
            $userId,
           'Event RSVP Confirmed',
            'You are registered for ' . $event->title . ' (' . $event->type . '). Join with the session link at start time.',
            'event',
            route('student.events')
        );

        // Notify Staff and Admins
        \App\Models\SystemNotification::notifyStaffAndAdmins(
           'New Event Registration',
            'Student ' . (Auth::user()?->name ?? 'Student') . ' registered for event: ' . $event->title . '.',
            'event',
            route('student.events'),
            $userId
        );

        return redirect()->back()->with('success', 'You have successfully registered for ' . $event->title . '! You can join directly with the meeting link at event time.');
    }

    public function unregisterEvent(Request $request, \App\Models\Event $event)
    {
        $userId = Auth::id();
        \Illuminate\Support\Facades\DB::table('event_registrations')
            ->where('event_id', $event->id)
            ->where('user_id', $userId)
            ->delete();

        return redirect()->back()->with('success', 'Your registration for ' . $event->title . ' has been cancelled.');
    }

    public function messages()
    {
        // Mock Messages - Keep existing logic or replace with real data eventually
        $messages = [
            [
                'id' => 1,
                'sender' => 'Admissions Team',
                'bg_color' => 'bg-primary-100 text-primary-600',
                'subject' => 'Welcome to Your Portal',
                'preview' => 'Please complete your profile to start applying...',
                'body' => 'Welcome to the Liberty Study Abroad platform! We are excited to assist you in your academic journey. Please ensure your profile is fully updated with accurate information to streamline your application process.',
                'date' => '1 day ago',
                'is_read' => false,
                'attachments' => [
                    ['name' => 'Student_Guide.pdf', 'size' => '2.5 MB', 'type' => 'pdf'],
                ]
            ],
            // ... (keeping other mocks same for simpler diff, or rely on real DB)
        ];

        return Inertia::render('Student/Messages', [
            'messages' => $messages
        ]);
    }

    public function becomeAuthor()
    {
        $user = Auth::user();
        if ($user->authorProfile) {
            return redirect()->route('author.dashboard');
        }

        return Inertia::render('Student/BecomeAuthor');
    }

    public function submitAuthorApplication(Request $request)
    {
        $user = Auth::user();

        if ($user->authorProfile) {
            return back()->with('error', 'You already have an author profile or application.');
        }

        $validated = $request->validate([
            'pen_name' => 'required|string|max:255',
            'bio' => 'required|string|max:1000',
        ]);

        \App\Models\Author::create([
            'user_id' => $user->id,
            'pen_name' => $validated['pen_name'],
            'bio' => $validated['bio'],
            'status' => 'pending',
            'commission_rate' => 30.00,
        ]);

        return redirect()->route('dashboard')->with('success', 'Author application submitted successfully! Waiting for admin approval.');
    }
}
