<?php

namespace App\Http\Controllers;

use Illuminate\Http\Request;
use Illuminate\Support\Facades\Auth;
use App\Models\Scholarship;
use App\Models\University;
use Inertia\Inertia;

class PublicController extends Controller
{
    public function scholarships(Request $request)
    {
        $query = Scholarship::with('university')->where('is_active', true);

        if ($request->filled('destination')) {
            $query->whereHas('university', function ($q) use ($request) {
                $q->where('country', 'like', '%' . $request->destination . '%');
            });
        }

        if ($request->filled('level')) {
            $query->where('study_level', 'like', '%' . $request->level . '%');
        }

        if ($request->filled('search')) {
            $search = $request->search;
            $query->where(function ($q) use ($search) {
                $q->where('title', 'like', '%' . $search . '%')
                    ->orWhere('institution_name', 'like', '%' . $search . '%')
                    ->orWhereHas('university', function ($uq) use ($search) {
                        $uq->where('name', 'like', '%' . $search . '%');
                    });
            });
        }

        $scholarships = $query->latest()->paginate(9)->withQueryString();

        // Get unique countries for filter
        $destinations = University::select('country')->distinct()->pluck('country');

        return Inertia::render('Scholarships/Index', [
            'scholarships' => $scholarships,
            'destinations' => $destinations,
            'filters' => $request->only(['destination', 'level', 'search']),
            'cms' => \App\Support\PublicPagesCms::get('scholarships'),
        ]);
    }
    public function blog(Request $request)
    {
        // Using UniversityStory as a fallback if Post is just a skeleton
        // But the user asked for "blog", and we have a Post model.
        // Assuming Post model has title, content, image, slug.
        $posts = \App\Models\Post::latest()->paginate(9);
        return Inertia::render('Blog/Index', [
            'posts' => $posts,
        ]);
    }

    public function blogShow($slug)
    {
        $post = \App\Models\Post::where('slug', $slug)->firstOrFail();
        return Inertia::render('Blog/Show', [
            'post' => $post,
        ]);
    }

    public function events(Request $request)
    {
        $events = \App\Models\Event::latest()->paginate(9);
        return Inertia::render('Events/Index', [
            'events' => $events,
        ]);
    }

    public function eventShow($slug)
    {
        $event = \App\Models\Event::where('slug', $slug)->firstOrFail();
        return Inertia::render('Events/Show', [
            'event' => $event,
        ]);
    }

    public function storeEnquiry(Request $request)
    {
        $validated = $request->validate([
            'full_name' => 'required|string|max:255',
            'nationality' => 'required|string|max:255',
            'country_of_residence' => 'required|string|max:255',
            'email' => 'required|email|max:255',
            'dial_code' => 'required|string|max:20',
            'phone' => 'required|string|max:50',
            'entry_level' => 'required|string|max:255',
            'course' => 'nullable|string|max:255',
            'custom_course' => 'nullable|string|max:255|required_if:course,Other|required_if:course,Other Programs',
            'intake_date' => 'required|string|max:255',
            'source' => 'nullable|string|max:255',
            'consent' => 'required',
        ]);

        $resolvedCourse = \App\Support\ApplicationDocumentHandler::resolveCourse(
            $validated['course'] ?? null,
            $validated['custom_course'] ?? null
        );

        $userId = Auth::id();

        // 1. Save to Enquiries database table
        $enquiry = \App\Models\Enquiry::create([
            'user_id' => $userId,
            'full_name' => $validated['full_name'],
            'nationality' => $validated['nationality'],
            'country_of_residence' => $validated['country_of_residence'],
            'email' => $validated['email'],
            'dial_code' => $validated['dial_code'],
            'phone' => $validated['phone'],
            'entry_level' => $validated['entry_level'],
            'course' => $resolvedCourse,
            'intake_date' => $validated['intake_date'],
            'source' => $validated['source'] ?? 'Website Direct',
            'status' => 'pending',
        ]);

        // 2. Notify Admin via Message thread
        $admin = \App\Models\User::where('role', 'admin')->first() ?? \App\Models\User::first();
        if ($admin) {
            \App\Models\Message::create([
                'sender_id' => $userId ?? $admin->id,
                'recipient_id' => $admin->id,
                'subject' => 'New Public Enquiry #' . $enquiry->id . ': ' . $validated['full_name'],
                'body' => "ENQUIRY DETAILS:\n" .
                          "------------------------\n" .
                          "Name: " . $validated['full_name'] . "\n" .
                          "Email: " . $validated['email'] . "\n" .
                          "Phone: " . $validated['dial_code'] . " " . $validated['phone'] . "\n" .
                          "Nationality: " . $validated['nationality'] . "\n" .
                          "Residence: " . $validated['country_of_residence'] . "\n" .
                          "Entry Level: " . $validated['entry_level'] . "\n" .
                          "Course: " . ($resolvedCourse ?? 'Not specified') . "\n" .
                          "Intake Date: " . $validated['intake_date'] . "\n" .
                          "Source: " . ($validated['source'] ?? 'Website Direct'),
                'is_read' => false,
            ]);
        }

        \App\Services\LsaNotificationService::sendEnquiryConfirmation($enquiry);

        return redirect()->back()->with('success', 'Thank you! Your enquiry has been submitted successfully.');
    }

    public function storeQuickApply(Request $request)
    {
        $validated = $request->validate([
            'full_name' => 'required|string|max:255',
            'nationality' => 'required|string|max:255',
            'country_of_residence' => 'required|string|max:255',
            'gender' => 'nullable|string|max:50',
            'email' => 'required|email|max:255',
            'dial_code' => 'required|string|max:20',
            'phone' => 'required|string|max:50',
            'entry_level' => 'required|string|max:255',
            'course' => 'nullable|string|max:255',
            'custom_course' => 'nullable|string|max:255|required_if:course,Other|required_if:course,Other Programs',
            'intake_date' => 'required|string|max:255',
            'source' => 'nullable|string|max:255',
            'consent' => 'required',
        ]);

        $resolvedCourse = \App\Support\ApplicationDocumentHandler::resolveCourse(
            $validated['course'] ?? null,
            $validated['custom_course'] ?? null
        );
        $validated['course'] = $resolvedCourse;
        if (!empty(trim((string) ($validated['custom_course'] ?? '')))) {
            $validated['custom_course'] = trim((string) $validated['custom_course']);
        }

        /** @var \App\Models\User|null $user */
        $user = Auth::user();
        if (!$user) {
            $existingUser = \App\Models\User::where('email', $validated['email'])->first();
            if ($existingUser) {
                if ($existingUser->role !== 'student') {
                    return back()->withErrors([
                        'email' => 'This email belongs to a staff or admin account. Please sign in first.',
                    ]);
                }
                // Never auto-login into an existing account without password verification
                $user = $existingUser;
            } else {
                $user = \App\Models\User::create([
                    'name' => $validated['full_name'],
                    'email' => $validated['email'],
                    'password' => \Illuminate\Support\Facades\Hash::make(\Illuminate\Support\Str::random(24)),
                    'role' => 'student',
                ]);
                Auth::login($user);
            }
        }

        $application = \App\Models\Application::create([
            'user_id' => $user->id,
            'program_id' => null,
            'status' => 'submitted',
            'submitted_at' => now(),
            'notes' => 'Quick Application from Sidebar Widget',
            'data' => $validated,
        ]);

        \App\Services\LsaNotificationService::sendApplicationSubmitted($application);

        return redirect()->back()->with('success', 'Application submitted successfully!');
    }

    public function appointments(Request $request)
    {
        $consultants = \App\Models\User::whereIn('role', ['admin', 'staff'])->get(['id', 'name', 'email']);
        $universities = \App\Models\University::select('id', 'name', 'slug', 'country', 'logo')->get();

        $myAppointments = [];
        if (Auth::check()) {
            $myAppointments = \App\Models\Appointment::with('consultant')
                ->where('user_id', Auth::id())
                ->latest()
                ->get();
        }

        return Inertia::render('Appointments/Book', [
            'consultants' => $consultants,
            'universities' => $universities,
            'preselectedUniversity' => $request->query('university', ''),
            'preselectedTopic' => $request->query('topic', ''),
            'myAppointments' => $myAppointments,
        ]);
    }

    public function storeAppointment(Request $request)
    {
        $validated = $request->validate([
            'full_name' => 'required|string|max:255',
            'email' => 'required|email|max:255',
            'dial_code' => 'nullable|string|max:20',
            'phone' => 'required|string|max:50',
            'date' => 'required|date|after_or_equal:today',
            'time' => 'required|string|max:50',
            'type' => 'nullable|string|max:50',
            'communication_channel' => 'nullable|string|max:50',
            'topic' => 'required|string|max:255',
            'university_name' => 'nullable|string|max:255',
            'notes' => 'nullable|string',
            'consultant_id' => 'nullable|exists:users,id',
        ]);

        /** @var \App\Models\User|null $user */
        $user = Auth::user();
        if (!$user) {
            $existingUser = \App\Models\User::where('email', $validated['email'])->first();
            if ($existingUser) {
                if ($existingUser->role !== 'student') {
                    return back()->withErrors([
                        'email' => 'This email belongs to a staff or admin account. Please sign in first.',
                    ]);
                }
                // Never auto-login into an existing account without password verification
                $user = $existingUser;
            } else {
                $user = \App\Models\User::create([
                    'name' => $validated['full_name'],
                    'email' => $validated['email'],
                    'password' => \Illuminate\Support\Facades\Hash::make(\Illuminate\Support\Str::random(24)),
                    'role' => 'student',
                ]);
                Auth::login($user);
            }
        }

        $appointment = \App\Models\Appointment::create([
            'user_id' => $user->id,
            'consultant_id' => $validated['consultant_id'] ?? null,
            'date' => $validated['date'],
            'time' => $validated['time'],
            'type' => $validated['type'] ?? 'virtual',
            'topic' => $validated['topic'],
            'phone' => ($validated['dial_code'] ?? '') . ' ' . $validated['phone'],
            'university_name' => $validated['university_name'] ?? null,
            'communication_channel' => $validated['communication_channel'] ?? 'Zoom',
            'notes' => $validated['notes'] ?? null,
            'status' => 'pending',
        ]);

        // Send System Notification to Admin & Staff
        \App\Models\SystemNotification::notifyStaffAndAdmins(
           'New Advisor Booking',
            'Applicant ' . $validated['full_name'] . ' booked a ' . $validated['topic'] . ' session for ' . $validated['date'] . ' at ' . $validated['time'] . ' (' . ($validated['communication_channel'] ?? 'Zoom') . ').',
            'appointment',
            route('admin.appointments.index'),
            $user->id
        );

        // Send Confirmation Notification to the Student
        \App\Models\SystemNotification::notifyUser(
            $user->id,
           'Consultation Scheduled',
            'Your advising session on ' . $validated['topic'] . ' is booked for ' . $validated['date'] . ' at ' . $validated['time'] . '. We will share meeting access shortly.',
            'appointment',
            route('student.appointments')
        );

        \App\Services\LsaNotificationService::sendAppointmentNotification($appointment, 'booked');

        return redirect()->back()->with('success', 'Your consultation session with an education advisor has been booked successfully! Our team will confirm your meeting details shortly.');
    }

    public function faq()
    {
        return Inertia::render('Public/Faq');
    }

    public function privacy()
    {
        return Inertia::render('Public/Privacy');
    }

    public function terms()
    {
        return Inertia::render('Public/Terms');
    }

    public function cookies()
    {
        return Inertia::render('Public/Cookies');
    }

    public function studentPortal()
    {
        if (Auth::check()) {
            return redirect()->route('dashboard');
        }
        return Inertia::render('Public/StudentPortal');
    }

    public function successCenter()
    {
        return Inertia::render('Public/SuccessCenter');
    }

    public function shortCourses()
    {
        return redirect()->route('programs.index', ['level' => 'Short Course']);
    }

    public function onlineDegrees()
    {
        return redirect()->route('programs.index', ['level' => 'Online']);
    }

    protected function renderCmsInfoPage(string $slug, array $extraActions = [])
    {
        $cms = \App\Support\PublicPagesCms::get($slug);
        $stats = \App\Support\PublicPagesCms::liveStats($slug);

        return Inertia::render('Public/InfoPage', [
            'pageTitle' => $cms['pageTitle'] ?? 'Liberty Study Abroad',
            'badge' => $cms['badge'] ?? 'Liberty Study Abroad',
            'heading' => $cms['heading'] ?? '',
            'accentHeading' => $cms['accentHeading'] ?? '',
            'subtitle' => $cms['subtitle'] ?? '',
            'stats' => $stats,
            'highlights' => $cms['highlights'] ?? [],
            'sections' => $cms['sections'] ?? [],
            'ctaTitle' => $cms['ctaTitle'] ?? 'Ready to Take the Next Step?',
            'ctaSubtitle' => $cms['ctaSubtitle'] ?? 'Speak directly with our senior admissions counsellors for personalized university, scholarship, and visa guidance.',
            'ctaButtonLabel' => $cms['ctaButtonLabel'] ?? 'Book Consultation →',
            'ctaButtonHref' => $cms['ctaButtonHref'] ?? '/appointments',
            'actions' => $extraActions,
        ]);
    }

    public function howToApply()
    {
        return Inertia::render('Public/HowToApply', [
            'cms' => \App\Support\PublicPagesCms::get('how-to-apply'),
        ]);
    }

    public function requirements()
    {
        return Inertia::render('Public/Requirements', [
            'cms' => \App\Support\PublicPagesCms::get('requirements'),
        ]);
    }

    public function deadlines()
    {
        return Inertia::render('Public/Deadlines', [
            'cms' => \App\Support\PublicPagesCms::get('deadlines'),
        ]);
    }

    public function visa()
    {
        return Inertia::render('Public/Visa', [
            'cms' => \App\Support\PublicPagesCms::get('visa'),
        ]);
    }

    public function financing()
    {
        return Inertia::render('Public/Financing', [
            'cms' => \App\Support\PublicPagesCms::get('financing'),
        ]);
    }

    public function aboutMission()
    {
        return $this->renderCmsInfoPage('about-mission', [
            ['label' => 'Explore Universities', 'href' => '/universities', 'variant' => 'gold'],
            ['label' => 'Book Free Consultation', 'href' => '/appointments', 'variant' => 'outline'],
        ]);
    }

    public function aboutLeadership()
    {
        return $this->renderCmsInfoPage('about-leadership', [
            ['label' => 'Schedule Counsellor Meeting', 'href' => '/appointments', 'variant' => 'gold'],
            ['label' => 'Contact Our Team', 'href' => '/contact', 'variant' => 'outline'],
        ]);
    }

    public function aboutCareers()
    {
        return $this->renderCmsInfoPage('about-careers', [
            ['label' => 'Send Your Application', 'href' => '/contact', 'variant' => 'gold'],
            ['label' => 'Learn Our Mission', 'href' => '/about/mission', 'variant' => 'outline'],
        ]);
    }

    public function partners()
    {
        return $this->renderCmsInfoPage('partners', [
            ['label' => 'Become a Partner University', 'href' => '/contact', 'variant' => 'gold'],
            ['label' => 'View Partner Directory', 'href' => '/universities', 'variant' => 'outline'],
        ]);
    }

    public function news(Request $request)
    {
        $posts = \App\Models\Post::latest()->paginate(9);
        return Inertia::render('Blog/Index', [
            'posts' => $posts,
            'cms' => \App\Support\PublicPagesCms::get('news'),
        ]);
    }

    public function stories(Request $request)
    {
        $posts = \App\Models\Post::latest()->paginate(9);
        return Inertia::render('Blog/Index', [
            'posts' => $posts,
            'cms' => \App\Support\PublicPagesCms::get('stories'),
        ]);
    }

    public function ambassadors()
    {
        return $this->renderCmsInfoPage('ambassadors', [
            ['label' => 'Apply as an Ambassador', 'href' => '/contact', 'variant' => 'gold'],
            ['label' => 'Visit Success Center', 'href' => '/success-center', 'variant' => 'outline'],
        ]);
    }

    public function alumni()
    {
        return $this->renderCmsInfoPage('alumni', [
            ['label' => 'Explore Partner Universities', 'href' => '/universities', 'variant' => 'gold'],
            ['label' => 'Upcoming Events', 'href' => '/events', 'variant' => 'outline'],
        ]);
    }

    public function housing()
    {
        return $this->renderCmsInfoPage('housing', [
            ['label' => 'Request Housing Support', 'href' => '/appointments', 'variant' => 'gold'],
            ['label' => 'Cost of Living Guide', 'href' => '/cost-of-living', 'variant' => 'outline'],
        ]);
    }

    public function costOfLiving()
    {
        return $this->renderCmsInfoPage('cost-of-living', [
            ['label' => 'Browse Scholarships', 'href' => '/scholarships', 'variant' => 'gold'],
            ['label' => 'Tuition & Financing', 'href' => '/process/financing', 'variant' => 'outline'],
        ]);
    }

    public function safety()
    {
        return $this->renderCmsInfoPage('safety', [
            ['label' => 'Read Student FAQs', 'href' => '/faq', 'variant' => 'gold'],
            ['label' => 'Talk to a Counsellor', 'href' => '/appointments', 'variant' => 'outline'],
        ]);
    }

    public function contact()
    {
        return Inertia::render('Public/Contact', [
            'cms' => \App\Support\PublicPagesCms::get('contact'),
        ]);
    }

    public function storeContact(Request $request)
    {
        $validated = $request->validate([
            'name' => 'required|string|max:255',
            'email' => 'required|email|max:255',
            'phone' => 'nullable|string|max:50',
            'subject' => 'required|string|max:255',
            'message' => 'required|string',
        ]);

        $admin = \App\Models\User::where('role', 'admin')->first() ?? \App\Models\User::first();
        if ($admin) {
            \App\Models\Message::create([
                'sender_id' => Auth::id() ?? $admin->id,
                'recipient_id' => $admin->id,
                'subject' => 'Contact Inquiry: ' . $validated['subject'] . ' (' . $validated['name'] . ')',
                'body' => "NEW INQUIRY VIA CONTACT FORM:\n" .
                          "Name: " . $validated['name'] . "\n" .
                          "Email: " . $validated['email'] . "\n" .
                          "Phone: " . ($validated['phone'] ?? 'N/A') . "\n" .
                          "Subject: " . $validated['subject'] . "\n\n" .
                          "Message:\n" . $validated['message'],
                'is_read' => false,
            ]);
        }

        return redirect()->back()->with('success', 'Thank you for reaching out! Your message has been sent to our admissions team.');
    }
}

