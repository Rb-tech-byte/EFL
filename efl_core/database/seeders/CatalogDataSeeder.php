<?php

namespace Database\Seeders;

use App\Models\BookCategory;
use App\Models\Program;
use App\Models\Scholarship;
use App\Models\University;
use App\Models\UniversityImportantDate;
use App\Models\UniversityStory;
use Illuminate\Database\Seeder;
use Illuminate\Support\Facades\Schema;

class CatalogDataSeeder extends Seeder
{
    /**
     * Idempotently seed the Liberty Study Abroad public catalog
     * (universities, programs, scholarships, important dates, stories, book categories).
     */
    public function run(): void
    {
        $jsonPath = database_path('seeders/data/catalog.json');
        if (!file_exists($jsonPath)) {
            $this->command?->warn("Catalog seed file not found at {$jsonPath}; skipping.");
            return;
        }

        $data = json_decode(file_get_contents($jsonPath), true);
        if (!is_array($data)) {
            $this->command?->error('Invalid JSON in catalog.json.');
            return;
        }

        $uniColumns = array_flip(Schema::getColumnListing('universities'));
        $progColumns = array_flip(Schema::getColumnListing('programs'));
        $scholColumns = array_flip(Schema::getColumnListing('scholarships'));
        $dateColumns = array_flip(Schema::getColumnListing('university_important_dates'));
        $storyColumns = array_flip(Schema::getColumnListing('university_stories'));
        $catColumns = array_flip(Schema::getColumnListing('book_categories'));

        $uniIdBySlug = [];

        // 1. Universities
        foreach ($data['universities'] ?? [] as $row) {
            if (empty($row['slug'])) {
                continue;
            }
            $payload = array_intersect_key($row, $uniColumns);
            unset($payload['slug']);

            $uni = University::updateOrCreate(
                ['slug' => $row['slug']],
                $payload
            );
            $uniIdBySlug[$uni->slug] = $uni->id;
        }

        // 2. Programs
        foreach ($data['programs'] ?? [] as $row) {
            $uniSlug = $row['_university_slug'] ?? null;
            $uniId = $uniSlug ? ($uniIdBySlug[$uniSlug] ?? University::where('slug', $uniSlug)->value('id')) : null;
            if (!$uniId || empty($row['slug'])) {
                continue;
            }

            $payload = array_intersect_key($row, $progColumns);
            $payload['university_id'] = $uniId;
            unset($payload['slug']);

            Program::updateOrCreate(
                ['slug' => $row['slug']],
                $payload
            );
        }

        // 3. Scholarships
        foreach ($data['scholarships'] ?? [] as $row) {
            if (empty($row['title'])) {
                continue;
            }
            $uniSlug = $row['_university_slug'] ?? null;
            $uniId = $uniSlug ? ($uniIdBySlug[$uniSlug] ?? University::where('slug', $uniSlug)->value('id')) : null;

            $payload = array_intersect_key($row, $scholColumns);
            if ($uniId) {
                $payload['university_id'] = $uniId;
            }

            Scholarship::updateOrCreate(
                ['title' => $row['title'], 'university_id' => $payload['university_id'] ?? null],
                $payload
            );
        }

        // 4. University Important Dates
        foreach ($data['university_important_dates'] ?? [] as $row) {
            $uniSlug = $row['_university_slug'] ?? null;
            $uniId = $uniSlug ? ($uniIdBySlug[$uniSlug] ?? University::where('slug', $uniSlug)->value('id')) : null;
            if (!$uniId || empty($row['title'])) {
                continue;
            }

            $payload = array_intersect_key($row, $dateColumns);
            $payload['university_id'] = $uniId;

            UniversityImportantDate::firstOrCreate(
                [
                    'university_id' => $uniId,
                    'title' => $row['title'],
                    'date' => $row['date'] ?? null,
                ],
                $payload
            );
        }

        // 5. University Stories
        foreach ($data['university_stories'] ?? [] as $row) {
            $uniSlug = $row['_university_slug'] ?? null;
            $uniId = $uniSlug ? ($uniIdBySlug[$uniSlug] ?? University::where('slug', $uniSlug)->value('id')) : null;
            if (!$uniId || empty($row['title'])) {
                continue;
            }

            $payload = array_intersect_key($row, $storyColumns);
            $payload['university_id'] = $uniId;

            UniversityStory::firstOrCreate(
                [
                    'university_id' => $uniId,
                    'title' => $row['title'],
                ],
                $payload
            );
        }

        // 6. Book Categories
        foreach ($data['book_categories'] ?? [] as $row) {
            if (empty($row['slug'])) {
                continue;
            }
            $payload = array_intersect_key($row, $catColumns);
            unset($payload['slug']);

            BookCategory::updateOrCreate(
                ['slug' => $row['slug']],
                $payload
            );
        }

        $this->command?->info(sprintf(
            'Catalog seeded: %d universities, %d programs, %d scholarships.',
            University::count(),
            Program::count(),
            Scholarship::count()
        ));
    }
}

