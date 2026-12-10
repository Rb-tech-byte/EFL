<?php

namespace App\Http\Controllers\Admin;

use App\Http\Controllers\Controller;
use Illuminate\Http\Request;

use App\Models\Scholarship;
use App\Models\University;
use Illuminate\Support\Str;
use Inertia\Inertia;

class ScholarshipController extends Controller
{
    /**
     * Display a listing of the resource.
     */
    public function index()
    {
        $scholarships = Scholarship::with('university')->latest()->get();
        $universities = University::select('id', 'name')->orderBy('name')->get();

        return Inertia::render('Admin/Scholarships', [
            'scholarships' => $scholarships,
            'universities' => $universities
        ]);
    }

    /**
     * Show the form for creating a new resource.
     */
    public function create()
    {
        //
    }

    /**
     * Store a newly created resource in storage.
     */
    public function store(Request $request)
    {
        $payload = $this->validateAndNormalize($request);
        $payload['slug'] = Str::slug($payload['title']) . '-' . Str::random(6);

        Scholarship::create($payload);

        return redirect()->back()->with('success', 'Scholarship created successfully.');
    }

    /**
     * Display the specified resource.
     */
    public function show(string $id)
    {
        //
    }

    /**
     * Show the form for editing the specified resource.
     */
    public function edit(string $id)
    {
        //
    }

    /**
     * Update the specified resource in storage.
     */
    public function update(Request $request, string $id)
    {
        $scholarship = Scholarship::findOrFail($id);
        $payload = $this->validateAndNormalize($request);

        if ($scholarship->title !== $payload['title']) {
            $payload['slug'] = Str::slug($payload['title']) . '-' . Str::random(6);
        }

        $scholarship->update($payload);

        return redirect()->back()->with('success', 'Scholarship updated successfully.');
    }

    /**
     * Validate and normalize institution (partner university or manual sponsor) and multiple study levels.
     *
     * @return array<string, mixed>
     */
    protected function validateAndNormalize(Request $request): array
    {
        // Treat '__other__' sentinel or blank string as null university_id so manual institution_name is used
        if ($request->input('university_id') === '__other__' || $request->input('university_id') === '') {
            $request->merge(['university_id' => null]);
        }

        $validated = $request->validate([
            'title' => 'required|string|max:255',
            'university_id' => 'nullable|integer|exists:universities,id|required_without:institution_name',
            'institution_name' => 'nullable|string|max:255|required_without:university_id',
            'study_level' => 'nullable|string|max:500',
            'study_levels' => 'nullable|array',
            'study_levels.*' => 'string|max:100',
            'funding_type' => 'nullable|string|max:255',
            'description' => 'nullable|string',
            'deadline' => 'nullable|date',
        ], [
            'university_id.required_without' => 'Please select a partner university or enter a custom institution/sponsor name.',
            'institution_name.required_without' => 'Please enter the institution, organization, or government sponsor name.',
        ]);

        // Normalize institution: partner university takes precedence if chosen; otherwise store manual sponsor name
        if (! empty($validated['university_id'])) {
            $validated['institution_name'] = null;
        } else {
            $validated['university_id'] = null;
            $validated['institution_name'] = trim((string) ($validated['institution_name'] ?? ''));
        }

        // Normalize multiple study levels into a clean comma-separated string
        if (is_array($validated['study_levels'] ?? null)) {
            $levels = array_values(array_unique(array_filter(
                array_map(fn ($v) => trim((string) $v), $validated['study_levels']),
                fn (string $v) => $v !== ''
            )));
            $validated['study_level'] = count($levels) > 0 ? implode(', ', $levels) : null;
        } elseif (isset($validated['study_level'])) {
            $levels = array_values(array_unique(array_filter(
                array_map('trim', explode(',', (string) $validated['study_level'])),
                fn (string $v) => $v !== ''
            )));
            $validated['study_level'] = count($levels) > 0 ? implode(', ', $levels) : null;
        }

        unset($validated['study_levels']);

        return $validated;
    }

    /**
     * Remove the specified resource from storage.
     */
    public function destroy(string $id)
    {
        Scholarship::findOrFail($id)->delete();
        return redirect()->back();
    }
}
