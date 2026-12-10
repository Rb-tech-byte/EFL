<?php

namespace App\Http\Controllers;

use Illuminate\Http\Request;
use Inertia\Inertia;
use Illuminate\Support\Facades\Auth;
use App\Models\User;
use App\Models\Application;
use App\Models\University;
use App\Models\Task;

class DashboardController extends Controller
{
    public function index()
    {
        /** @var \App\Models\User $user */
        $user = Auth::user();
        if ($user->role === 'admin') {
            return $this->adminDashboard();
        } elseif ($user->role === 'staff') {
            return $this->staffDashboard();
        } elseif ($user->role === 'author') {
            return redirect()->route('author.dashboard');
        }
        return $this->studentDashboard();
    }

    private function adminDashboard()
    {
        $revenue = \App\Models\Payment::where('status', 'paid')->sum('amount')
            + \App\Models\Order::where('status', 'completed')->sum('total');

        $recentApplications = Application::with(['user', 'program.university'])
            ->latest()
            ->take(5)
            ->get()
            ->map(function ($app) {
                return [
                    'id' => 'app-' . $app->id,
                    'user' => $app->user?->name ?? 'Unknown User',
                    'action' => 'Submitted Application',
                    'target' => $app->program?->university?->name ?? 'Direct Application',
                    'date' => $app->created_at?->diffForHumans() ?? '',
                    'timestamp' => $app->created_at?->timestamp ?? 0,
                    'status' => $app->status,
                ];
            });

        $recentUsers = User::latest()
            ->take(3)
            ->get()
            ->map(function ($u) {
                return [
                    'id' => 'user-' . $u->id,
                    'user' => $u->name,
                    'action' => 'Joined Platform',
                    'target' => 'Registration',
                    'date' => $u->created_at?->diffForHumans() ?? '',
                    'timestamp' => $u->created_at?->timestamp ?? 0,
                    'status' => 'completed',
                ];
            });

        $recent_activity = $recentApplications
            ->concat($recentUsers)
            ->sortByDesc('timestamp')
            ->values()
            ->all();

        return Inertia::render('Admin/Dashboard', [
            'stats' => [
                'total_students' => User::where('role', 'student')->count(),
                'active_applications' => Application::whereIn('status', ['submitted', 'under_review'])->count(),
                'total_universities' => University::count(),
                'pending_appointments' => \App\Models\Appointment::where('status', 'pending')->count(),
                'revenue' => $revenue,
                'pending_tasks' => Task::where('user_id', Auth::id())->where('status', 'pending')->count(),
            ],
            'recent_activity' => $recent_activity,
        ]);
    }

    private function staffDashboard()
    {
        return Inertia::render('Staff/Dashboard', [
            'stats' => [
                'pending_applications' => Application::where('status', 'submitted')->count(), // Pretend these are assigned
                'my_tasks' => Task::where('user_id', Auth::id())->where('status', 'pending')->count(),
            ],
        ]);
    }

    private function studentDashboard()
    {
        /** @var \App\Models\User $user */
        $user = Auth::user();

        $stats = [
            ['label' => 'Active Applications', 'value' => $user->applications()->whereIn('status', ['submitted', 'under_review'])->count(), 'icon' => '01', 'color' => 'bg-primary-50 text-primary-700'],
            ['label' => 'Total Applications', 'value' => $user->applications()->count(), 'icon' => '02', 'color' => 'bg-primary-50 text-primary-700'],
            ['label' => 'Pending Tasks', 'value' => $user->tasks()->where('status', 'pending')->count(), 'icon' => '03', 'color' => 'bg-primary-50 text-primary-700'],
            ['label' => 'Profile Completion', 'value' => '85%', 'icon' => '04', 'color' => 'bg-primary-50 text-primary-700'], // hardcoded for now
        ];

        $recentApplications = $user->applications()
            ->with(['program.university', 'processor:id,name,email,role,signature_path,signature_title'])
            ->latest()
            ->take(5)
            ->get()
            ->map(function ($app) {
                return [
                    'id' => $app->id,
                    'university' => $app->program?->university?->name ?? 'Unknown University',
                    'university_logo' => $app->program?->university?->logo_url ?? null,
                    'program' => $app->program?->title ?? 'Unknown Program',
                    'program_id' => $app->program_id,
                    'status' => $app->status,
                    'status_label' => ucfirst(str_replace('_', ' ', $app->status)),
                    'date' => $app->created_at->format('M d, Y'),
                    'processed_at' => $app->processed_at?->toIso8601String(),
                    'processor' => $app->processor ? [
                        'id' => $app->processor->id,
                        'name' => $app->processor->name,
                        'role' => $app->processor->role,
                        'signature_url' => $app->processor->signature_url,
                        'signature_title' => $app->processor->defaultSignatoryTitle(),
                    ] : null,
                    'statusColor' => $this->getStatusColor($app->status),
                    'data' => $app->data, // For preview
                ];
            });

        // Mock Messages
        $messages = [
            ['id' => 1, 'sender' => 'Admissions Team', 'subject' => 'Welcome to Your Portal', 'preview' => 'Please complete your profile to start applying...', 'date' => '1 day ago', 'is_read' => false],
            ['id' => 2, 'sender' => 'System', 'subject' => 'Profile Updated', 'preview' => 'You successfully updated your contact details.', 'date' => '2 days ago', 'is_read' => true],
        ];

        // Recommended Universities
        $universities = University::inRandomOrder()->take(4)->get()->map(function ($uni) {
            return [
                'id' => $uni->id,
                'name' => $uni->name,
                'logo' => $uni->logo_url, // helper or direct
                'location' => $uni->country,
                'slug' => $uni->slug ?? $uni->id,
            ];
        });

        return Inertia::render('Student/Dashboard', [
            'stats' => $stats,
            'recentApplications' => $recentApplications,
            'messages' => $messages,
            'universities' => $universities,
            'userName' => $user->name,
        ]);
    }

    private function getStatusColor($status)
    {
        switch ($status) {
            case 'accepted':
                return 'bg-green-100 text-green-700';
            case 'rejected':
                return 'bg-red-100 text-red-700';
            case 'under_review':
                return 'bg-yellow-100 text-yellow-700';
            default:
                return 'bg-gray-100 text-gray-700';
        }
    }
}
