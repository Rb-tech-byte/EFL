<?php

namespace App\Http\Controllers\Admin;

use App\Http\Controllers\Controller;
use Illuminate\Http\Request;

use App\Models\Appointment;
use Inertia\Inertia;

class AppointmentController extends Controller
{
    public function index()
    {
        $appointments = Appointment::with(['user', 'consultant'])->latest()->get();

        // Get students and staff for the form
        $students = \App\Models\User::where('role', 'student')->get(['id', 'name', 'email']);
        $consultants = \App\Models\User::whereIn('role', ['admin', 'staff'])->get(['id', 'name']);

        return Inertia::render('Admin/Appointments/Index', [
            'appointments' => $appointments,
            'students' => $students,
            'consultants' => $consultants,
        ]);
    }

    public function store(Request $request)
    {
        $validated = $request->validate([
            'user_id' => 'required|exists:users,id',
            'consultant_id' => 'nullable|exists:users,id',
            'date' => 'required|date',
            'time' => 'required',
            'status' => 'required|string',
            'type' => 'required|string',
            'topic' => 'nullable|string|max:255',
            'phone' => 'nullable|string|max:50',
            'university_name' => 'nullable|string|max:255',
            'communication_channel' => 'nullable|string|max:50',
            'notes' => 'nullable|string',
            'meeting_link' => 'nullable|string',
        ]);

        $appointment = Appointment::create($validated);

        \App\Models\SystemNotification::notifyStaffAndAdmins(
            'New Appointment Scheduled',
            'An appointment was scheduled for ' . ($appointment->user?->name ?? 'Student') . ' on ' . $appointment->date . ' at ' . $appointment->time . '.',
            'appointment',
            route('staff.appointments'),
            auth()->id()
        );

        \App\Services\LsaNotificationService::sendAppointmentNotification(
            $appointment,
            (string) $appointment->status,
            auth()->id()
        );

        return back()->with('success', 'Appointment created successfully');
    }

    public function update(Request $request, Appointment $appointment)
    {
        $validated = $request->validate([
            'user_id' => 'required|exists:users,id',
            'consultant_id' => 'nullable|exists:users,id',
            'date' => 'required|date',
            'time' => 'required',
            'status' => 'required|string',
            'type' => 'required|string',
            'topic' => 'nullable|string|max:255',
            'phone' => 'nullable|string|max:50',
            'university_name' => 'nullable|string|max:255',
            'communication_channel' => 'nullable|string|max:50',
            'notes' => 'nullable|string',
            'meeting_link' => 'nullable|string',
        ]);

        $appointment->update($validated);

        \App\Models\SystemNotification::notifyUser(
            $appointment->user_id,
            'Consultation ' . ucfirst((string) $appointment->status),
            'Your consultation on ' . $appointment->date . ' at ' . $appointment->time . ' is now ' . strtoupper((string) $appointment->status) . '.',
            'appointment',
            route('student.appointments'),
            auth()->id()
        );

        \App\Services\LsaNotificationService::sendAppointmentNotification(
            $appointment->fresh(['user', 'consultant']),
            (string) $appointment->status,
            auth()->id()
        );

        return back()->with('success', 'Appointment updated successfully');
    }

    public function destroy(Appointment $appointment)
    {
        $appointment->delete();
        return back()->with('success', 'Appointment deleted successfully');
    }
}
