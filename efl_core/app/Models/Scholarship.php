<?php

namespace App\Models;

use Illuminate\Database\Eloquent\Factories\HasFactory;
use Illuminate\Database\Eloquent\Model;

class Scholarship extends Model
{
    use HasFactory;

    protected $fillable = [
        'university_id',
        'institution_name',
        'title',
        'slug',
        'description',
        'study_level',
        'funding_type',
        'deadline',
        'is_active',
    ];

    protected $casts = [
        'deadline' => 'date',
        'is_active' => 'boolean',
    ];

    protected $appends = [
        'institution_display',
        'study_levels',
    ];

    public function getInstitutionDisplayAttribute(): string
    {
        if ($this->relationLoaded('university') && $this->university) {
            return (string) $this->university->name;
        }

        if ($this->university_id && $this->university) {
            return (string) $this->university->name;
        }

        return trim((string) ($this->institution_name ?? '')) ?: 'Independent Sponsor';
    }

    /**
     * @return array<int, string>
     */
    public function getStudyLevelsAttribute(): array
    {
        $raw = trim((string) ($this->study_level ?? ''));
        if ($raw === '') {
            return [];
        }

        return array_values(array_unique(array_filter(
            array_map('trim', explode(',', $raw)),
            fn (string $v) => $v !== ''
        )));
    }

    public function university()
    {
        return $this->belongsTo(University::class);
    }
}
