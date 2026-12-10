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

    public function howToApply()
    {
        return Inertia::render('Public/HowToApply');
    }

    public function requirements()
    {
        return Inertia::render('Public/Requirements');
    }

    public function deadlines()
    {
        return Inertia::render('Public/Deadlines');
    }

    public function visa()
    {
        return Inertia::render('Public/Visa');
    }

    public function financing()
    {
        return Inertia::render('Public/Financing');
    }

    public function aboutMission()
    {
        $univCount = University::count();
        $countryCount = University::distinct('country')->count();
        $programCount = \App\Models\Program::count();
        $scholarshipCount = Scholarship::count();

        return Inertia::render('Public/InfoPage', [
            'pageTitle' => 'Our Mission — Liberty Study Abroad',
            'badge' => 'About Liberty Study Abroad',
            'heading' => 'Empowering Students Through',
            'accentHeading' => 'Global Education Access',
            'subtitle' => 'Liberty Study Abroad connects ambitious students worldwide with accredited universities, transparent admissions, scholarship pathways, and trusted visa guidance from first inquiry to graduation.',
            'stats' => [
                ['value' => ($univCount > 0 ? $univCount : 50) . '+', 'label' => 'Partner Universities'],
                ['value' => ($countryCount > 0 ? $countryCount : 15) . '+', 'label' => 'Study Destinations'],
                ['value' => ($programCount > 0 ? $programCount : 200) . '+', 'label' => 'Degree Programs'],
                ['value' => ($scholarshipCount > 0 ? $scholarshipCount : 25) . '+', 'label' => 'Scholarship Pathways'],
            ],
            'highlights' => [
                [
                   'icon' =>'',
                    'title' => 'Direct & Transparent Admissions',
                    'description' => 'We streamline international university applications with clear eligibility checks, verified documentation, and direct institutional channels.',
                ],
                [
                   'icon' =>'',
                    'title' => 'Global Opportunity Without Borders',
                    'description' => 'Students across Africa, Asia, Europe, and the Americas rely on our advisors to unlock accredited programs and merit-based funding.',
                ],
                [
                   'icon' =>'',
                    'title' => 'Student-First Counseling',
                    'description' => 'Every recommendation is tailored to academic goals, career trajectory, and family budget—never one-size-fits-all placements.',
                ],
            ],
            'sections' => [
                [
                    'heading' => 'Our Vision',
                    'body' => 'To be the most trusted international admissions partner, making world-class higher education accessible, affordable, and stress-free for every qualified learner.',
                    'bullets' => [
                        'Verified partnerships with accredited universities worldwide',
                        'End-to-end document preparation, scholarship coaching, and visa readiness',
                        'Dedicated pre-departure and post-arrival student support',
                    ],
                ],
                [
                    'heading' => 'Our Core Values',
                    'body' => 'Integrity, academic rigor, and lifelong mentorship guide every interaction between our counselors, students, parents, and university partners.',
                    'bullets' => [
                        'Honest guidance on tuition, living costs, and admission timelines',
                        'Zero hidden surprises during offer issuance or visa processing',
                        'Continuous support from campus arrival through career launch',
                    ],
                ],
            ],
            'actions' => [
                ['label' => 'Explore Universities', 'href' => '/universities', 'variant' => 'gold'],
                ['label' => 'Book Free Consultation', 'href' => '/appointments', 'variant' => 'outline'],
            ],
        ]);
    }

    public function aboutLeadership()
    {
        return Inertia::render('Public/InfoPage', [
            'pageTitle' => 'Leadership — Liberty Study Abroad',
            'badge' => 'Governance & Expertise',
            'heading' => 'Meet Our Global',
            'accentHeading' => 'Admissions Leadership',
            'subtitle' => 'Our leadership team brings together international educators, enrollment specialists, and visa compliance advisors dedicated to student success.',
            'highlights' => [
                [
                   'icon' =>'',
                    'title' => 'Academic Advisory Office',
                    'description' => 'Guides curriculum matching, credit transfer assessments, and degree pathway selection for undergraduate, master’s, and PhD applicants.',
                ],
                [
                   'icon' =>'',
                    'title' => 'Visa & Compliance Directorate',
                    'description' => 'Maintains up-to-date embassy requirements, financial proof standards, and pre-interview coaching across major study destinations.',
                ],
                [
                   'icon' =>'',
                    'title' => 'University Partnerships Team',
                    'description' => 'Builds direct institutional relationships, secures exclusive tuition scholarships, and oversees fast-track offer turnarounds.',
                ],
            ],
            'sections' => [
                [
                    'heading' => 'Ethical Recruitment Standards',
                    'body' => 'Liberty Study Abroad operates under strict international student recruitment principles to protect applicant welfare and academic quality.',
                    'bullets' => [
                        'Clear written guidance on program entry requirements and fees',
                        'Direct verification of transcripts, English scores, and offer letters',
                        'Accountable case officers assigned to every active application',
                    ],
                ],
                [
                    'heading' => 'Connect With Our Advisors',
                    'body' => 'Whether you are a prospective student, parent, or university representative, our senior team is available for 1-on-1 consultations.',
                    'bullets' => [
                        'Virtual video consultations via Live Meet & Zoom',
                        'Direct WhatsApp & Student Portal messaging support',
                        'Dedicated institutional partnership onboarding',
                    ],
                ],
            ],
            'actions' => [
                ['label' => 'Schedule Advisor Meeting', 'href' => '/appointments', 'variant' => 'gold'],
                ['label' => 'Contact Our Team', 'href' => '/contact', 'variant' => 'outline'],
            ],
        ]);
    }

    public function aboutCareers()
    {
        return Inertia::render('Public/InfoPage', [
            'pageTitle' => 'Careers — Liberty Study Abroad',
            'badge' => 'Join Our Mission',
            'heading' => 'Build Your Career in',
            'accentHeading' => 'International Education',
            'subtitle' => 'Help students transform their futures. We are always excited to meet passionate admissions advisors, visa specialists, and regional partnership managers.',
            'highlights' => [
                [
                   'icon' =>'',
                    'title' => 'Admissions Counselors',
                    'description' => 'Guide applicants from initial university shortlisting through offer acceptance and scholarship applications.',
                ],
                [
                   'icon' =>'',
                    'title' => 'Student Success Coaches',
                    'description' => 'Support accepted students with pre-departure briefings, housing coordination, and first-semester transition.',
                ],
                [
                   'icon' =>'',
                    'title' => 'University Relations Specialists',
                    'description' => 'Expand our global partner network and coordinate joint recruitment fairs, webinars, and institutional events.',
                ],
            ],
            'sections' => [
                [
                    'heading' => 'Why Work With Liberty Study Abroad',
                    'body' => 'We combine modern digital admissions tools with human mentorship in a collaborative, impact-driven environment.',
                    'bullets' => [
                        'Direct impact on thousands of international student journeys',
                        'Flexible hybrid and remote regional collaboration',
                        'Ongoing training on global higher-education and visa policies',
                    ],
                ],
                [
                    'heading' => 'How to Apply',
                    'body' => 'Send your CV and a short note about the role you are interested in via our Contact page or email info@libertystudyabroad.com.',
                    'bullets' => [
                        'Include your relevant education or counseling background',
                        'Highlight regional markets or languages you support',
                        'Our talent team responds to qualified candidates promptly',
                    ],
                ],
            ],
            'actions' => [
                ['label' => 'Send Your Application', 'href' => '/contact', 'variant' => 'gold'],
                ['label' => 'Learn Our Mission', 'href' => '/about/mission', 'variant' => 'outline'],
            ],
        ]);
    }

    public function partners()
    {
        $univCount = University::count();

        return Inertia::render('Public/InfoPage', [
            'pageTitle' => 'For Universities & Partners — Liberty Study Abroad',
            'badge' => 'Institutional Partnerships',
            'heading' => 'Partner With Us to Reach',
            'accentHeading' => 'Qualified Global Students',
            'subtitle' => 'Liberty Study Abroad connects accredited universities and colleges with pre-screened, document-verified international applicants ready to enroll.',
            'stats' => [
                ['value' => ($univCount > 0 ? $univCount : 50) . '+', 'label' => 'Active Partners'],
                ['value' => '100%', 'label' => 'Document Pre-Screening'],
                ['value' => '24/7', 'label' => 'Portal Tracking'],
                ['value' => 'Global', 'label' => 'Applicant Reach'],
            ],
            'highlights' => [
                [
                   'icon' =>'',
                    'title' => 'Pre-Verified Applications',
                    'description' => 'Every student file is checked for passport validity, academic transcripts, and English proficiency before submission.',
                ],
                [
                   'icon' =>'',
                    'title' => 'Targeted Program Visibility',
                    'description' => 'Showcase your institution, flagship degrees, tuition scholarships, and upcoming webinars directly to high-intent students.',
                ],
                [
                   'icon' =>'',
                    'title' => 'High Visa & Enrollment Conversion',
                    'description' => 'Our dedicated visa prep and pre-departure orientation help maximize offer-to-enrollment yields each intake.',
                ],
            ],
            'actions' => [
                ['label' => 'Become a Partner University', 'href' => '/contact', 'variant' => 'gold'],
                ['label' => 'View Partner Directory', 'href' => '/universities', 'variant' => 'outline'],
            ],
        ]);
    }

    public function news(Request $request)
    {
        return $this->blog($request);
    }

    public function stories(Request $request)
    {
        return $this->blog($request);
    }

    public function ambassadors()
    {
        return Inertia::render('Public/InfoPage', [
            'pageTitle' => 'Student Ambassadors — Liberty Study Abroad',
            'badge' => 'Global Student Community',
            'heading' => 'Connect With Our',
            'accentHeading' => 'Student Ambassadors',
            'subtitle' => 'Hear firsthand from international students already studying at our partner universities about campus life, academics, housing, and adapting abroad.',
            'highlights' => [
                [
                   'icon' =>'',
                    'title' => 'Peer-to-Peer Insights',
                    'description' => 'Get honest advice about courses, professors, student clubs, and settling into a new city from students who made the move.',
                ],
                [
                   'icon' =>'',
                    'title' => 'Arrival & Orientation Buddies',
                    'description' => 'New arrivals connect with experienced ambassadors for airport tips, local transport, banking, and campus tours.',
                ],
                [
                   'icon' =>'',
                    'title' => 'Become an LSA Ambassador',
                    'description' => 'Current students can represent Liberty Study Abroad on campus, mentor incoming applicants, and earn leadership recognition.',
                ],
            ],
            'actions' => [
                ['label' => 'Apply as an Ambassador', 'href' => '/contact', 'variant' => 'gold'],
                ['label' => 'Visit Success Center', 'href' => '/success-center', 'variant' => 'outline'],
            ],
        ]);
    }

    public function alumni()
    {
        return Inertia::render('Public/InfoPage', [
            'pageTitle' => 'Alumni Network — Liberty Study Abroad',
            'badge' => 'Lifelong Global Network',
            'heading' => 'Liberty Study Abroad',
            'accentHeading' => 'Global Alumni Network',
            'subtitle' => 'Our support continues beyond graduation. Join a growing international community of graduates working across engineering, healthcare, business, and technology.',
            'highlights' => [
                [
                   'icon' =>'',
                    'title' => 'Career & Mentorship',
                    'description' => 'Connect with graduates across global hubs for industry advice, portfolio reviews, and post-study work visa experiences.',
                ],
                [
                   'icon' =>'',
                    'title' => 'Global Meetups & Webinars',
                    'description' => 'Participate in virtual career panels, regional alumni gatherings, and university networking events throughout the year.',
                ],
                [
                   'icon' =>'',
                    'title' => 'Graduate School Pathways',
                    'description' => 'Returning alumni receive priority advising for Master’s, MBA, PhD, and research fellowship applications.',
                ],
            ],
            'actions' => [
                ['label' => 'Explore Partner Universities', 'href' => '/universities', 'variant' => 'gold'],
                ['label' => 'Upcoming Events', 'href' => '/events', 'variant' => 'outline'],
            ],
        ]);
    }

    public function housing()
    {
        return Inertia::render('Public/InfoPage', [
            'pageTitle' => 'Student Accommodations — Liberty Study Abroad',
            'badge' => 'Living Abroad',
            'heading' => 'Safe & Comfortable',
            'accentHeading' => 'Student Accommodations',
            'subtitle' => 'Securing reliable housing before you board your flight gives you and your family complete peace of mind from day one.',
            'highlights' => [
                [
                   'icon' =>'',
                    'title' => 'On-Campus University Dorms',
                    'description' => 'Direct assistance reserving official university residence halls with meal plans, high-speed internet, and 24/7 campus security.',
                ],
                [
                   'icon' =>'',
                    'title' => 'Verified Student Residences',
                    'description' => 'Private studios and shared apartments vetted for proximity to campus, transparent lease terms, and student-friendly amenities.',
                ],
                [
                   'icon' =>'',
                    'title' => 'Airport Pickup & Check-In',
                    'description' => 'Pre-departure checklists and arrival coordination so your move-in is smooth even if you land late at night.',
                ],
            ],
            'actions' => [
                ['label' => 'Request Housing Support', 'href' => '/appointments', 'variant' => 'gold'],
                ['label' => 'Cost of Living Guide', 'href' => '/cost-of-living', 'variant' => 'outline'],
            ],
        ]);
    }

    public function costOfLiving()
    {
        return Inertia::render('Public/InfoPage', [
            'pageTitle' => 'Cost of Living Guide — Liberty Study Abroad',
            'badge' => 'Financial Planning',
            'heading' => 'Transparent Student',
            'accentHeading' => 'Cost of Living Guide',
            'subtitle' => 'Plan your study abroad budget with confidence. Understand typical monthly housing, food, transport, and health insurance expenses across top destinations.',
            'highlights' => [
                [
                   'icon' =>'',
                    'title' => 'Accommodation (40–50%)',
                    'description' => 'On-campus dormitories and shared student apartments generally offer the most predictable monthly utility-inclusive rates.',
                ],
                [
                   'icon' =>'',
                    'title' => 'Food, Transit & Books (30–40%)',
                    'description' => 'Student transit passes, campus cafeterias, and digital textbooks help keep day-to-day living costs highly manageable.',
                ],
                [
                   'icon' =>'',
                    'title' => 'Scholarships & Part-Time Work',
                    'description' => 'Combine merit tuition grants with permitted student part-time work hours to offset living expenses responsibly.',
                ],
            ],
            'actions' => [
                ['label' => 'Browse Scholarships', 'href' => '/scholarships', 'variant' => 'gold'],
                ['label' => 'Tuition & Financing', 'href' => '/process/financing', 'variant' => 'outline'],
            ],
        ]);
    }

    public function safety()
    {
        return Inertia::render('Public/InfoPage', [
            'pageTitle' => 'Student Safety & Wellness — Liberty Study Abroad',
            'badge' => 'Care & Protection',
            'heading' => 'Your Safety, Health &',
            'accentHeading' => 'Campus Wellness First',
            'subtitle' => 'Studying in a new country should feel exciting and secure. We prepare students and families with health coverage, emergency contacts, and campus support resources.',
            'highlights' => [
                [
                   'icon' =>'',
                    'title' => '24/7 Campus Security & Orientation',
                    'description' => 'Every partner university provides emergency hotlines, safe-walk services, and mandatory international safety briefings.',
                ],
                [
                   'icon' =>'',
                    'title' => 'Student Health Insurance',
                    'description' => 'Guidance on mandatory student health plans, campus clinics, and registration with local medical providers upon arrival.',
                ],
                [
                   'icon' =>'',
                    'title' => 'Mental Health & Cultural Adaptation',
                    'description' => 'Access confidential university counseling, peer support groups, and advisor check-ins throughout your adjustment period.',
                ],
            ],
            'actions' => [
                ['label' => 'Read Student FAQs', 'href' => '/faq', 'variant' => 'gold'],
                ['label' => 'Talk to an Advisor', 'href' => '/appointments', 'variant' => 'outline'],
            ],
        ]);
    }

    public function contact()
    {
        return Inertia::render('Public/Contact');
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

