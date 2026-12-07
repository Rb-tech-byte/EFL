<?php

namespace Database\Seeders;

use Illuminate\Database\Seeder;
use App\Models\University;
use App\Models\UniversityImportantDate;
use App\Models\UniversityStory;
use Illuminate\Support\Str;

class UniversityProfileSeeder extends Seeder
{
    public function run(): void
    {
        // Update existing universities with profile data
        $universities = University::all();

        foreach ($universities as $university) {
            $university->update([
                'university_type' => $university->university_type ?: 'Public',
                'student_count' => $university->student_count ?: rand(10000, 30000),
                'about_content' => $university->about_content ?: "<h3>About {$university->name}</h3><p>{$university->name} is a leading institution committed to academic excellence and innovation. We provide world-class education and research opportunities for international students.</p>",
                'academics_content' => $university->academics_content ?: "<h3>Academic Programs</h3><p>We offer a wide range of undergraduate and graduate programs across Engineering, Business, Sciences, and Health.</p>",
                'admissions_content' => $university->admissions_content ?: "<h3>Admission Requirements</h3><ul><li>Completed application form</li><li>Official transcripts</li><li>English proficiency test scores (TOEFL/IELTS)</li><li>Valid international passport</li></ul>",
                'costs_content' => $university->costs_content ?: "<h3>Tuition and Fees</h3><p>Scholarships and flexible installment plans are available for qualified international applicants.</p>",
                'campus_life_content' => $university->campus_life_content ?: "<h3>Campus Life</h3><p>Vibrant student organizations, international student support, and modern campus facilities.</p>",
            ]);

            // Create Important Dates idempotently
            UniversityImportantDate::firstOrCreate(
                ['university_id' => $university->id, 'title' => 'Application Deadline'],
                ['date' => '2026-01-15', 'order' => 1]
            );

            UniversityImportantDate::firstOrCreate(
                ['university_id' => $university->id, 'title' => 'Transfer Deadline'],
                ['date' => '2026-03-01', 'order' => 2]
            );

            UniversityImportantDate::firstOrCreate(
                ['university_id' => $university->id, 'title' => 'Payment Deadline'],
                ['date' => '2026-05-15', 'order' => 3]
            );

            UniversityImportantDate::firstOrCreate(
                ['university_id' => $university->id, 'title' => 'Arrival & Check-in Date'],
                ['date' => '2026-08-20', 'order' => 4]
            );

            // Create Stories idempotently
            UniversityStory::firstOrCreate(
                ['university_id' => $university->id, 'title' => 'Bring Your Best Startup Ideas to Life'],
                [
                    'description' => 'Discover how students at ' . $university->name . ' are turning innovative ideas into successful ventures with support from our entrepreneurship center.',
                    'image' => 'https://images.unsplash.com/photo-1523050854058-8df90110c9f1?w=400',
                    'link' => '/blog',
                    'order' => 1,
                ]
            );

            UniversityStory::firstOrCreate(
                ['university_id' => $university->id, 'title' => 'A Student\'s Guide to Living in ' . explode(',', $university->country)[0]],
                [
                    'description' => 'Essential tips for international students adapting to life in ' . $university->country . ' and making the most of your university experience.',
                    'image' => 'https://images.unsplash.com/photo-1541339907198-e08756dedf3f?w=400',
                    'link' => '/housing',
                    'order' => 2,
                ]
            );

            UniversityStory::firstOrCreate(
                ['university_id' => $university->id, 'title' => 'Explore Unique Research Opportunities'],
                [
                    'description' => 'Learn about cutting-edge research programs available to students at ' . $university->name . ' and how you can get involved.',
                    'image' => 'https://images.unsplash.com/photo-1532094349884-543bc11b234d?w=400',
                    'link' => '/programs',
                    'order' => 3,
                ]
            );
        }

        $this->command->info('University profiles seeded successfully!');
    }
}
