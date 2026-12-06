<?php

namespace Database\Seeders;

use Illuminate\Database\Seeder;
use App\Models\Event;
use Carbon\Carbon;

class StudentEventsSeeder extends Seeder
{
    public function run(): void
    {
        Event::updateOrCreate(
            ['slug' => 'uk-london-university-admissions-visa-masterclass-2026'],
            [
                'title' => 'UK & London University Admissions & Visa Masterclass 2026',
                'description' => 'Join senior admissions officers and licensed visa advisors from UK partner universities for an exclusive briefing on CAS letters, bank statement requirements, and full/partial tuition scholarships.',
                'start_time' => Carbon::now()->addDays(5)->setTime(14, 0),
                'end_time' => Carbon::now()->addDays(5)->setTime(16, 0),
                'location' => 'Zoom Live Virtual Auditorium',
                'type' => 'webinar',
                'link' => 'https://zoom.us/j/9876543210',
                'is_public' => true,
            ]
        );

        Event::updateOrCreate(
            ['slug' => 'global-student-orientation-scholarship-essay-workshop'],
            [
                'title' => 'Global Student Orientation & Scholarship Essay Writing Workshop',
                'description' => 'Learn how to craft high-impact personal statements and winning scholarship essays with certified international education counselors and admissions reviewers.',
                'start_time' => Carbon::now()->addDays(12)->setTime(16, 30),
                'end_time' => Carbon::now()->addDays(12)->setTime(18, 30),
                'location' => 'Google Meet & LSA Student Lounge',
                'type' => 'workshop',
                'link' => 'https://meet.google.com/abc-defg-hij',
                'is_public' => true,
            ]
        );

        Event::updateOrCreate(
            ['slug' => 'virtual-campus-tour-live-qa-hull-london'],
            [
                'title' => 'Virtual Campus Tour & Live Q&A: University of Hull London',
                'description' => 'Explore state-of-the-art facilities, campus life, student housing, and career placement opportunities in Central London with current international alumni.',
                'start_time' => Carbon::now()->addDays(18)->setTime(11, 0),
                'end_time' => Carbon::now()->addDays(18)->setTime(12, 30),
                'location' => 'Virtual HD Broadcast',
                'type' => 'campus_tour',
                'link' => 'https://zoom.us/j/8765432109',
                'is_public' => true,
            ]
        );
    }
}
