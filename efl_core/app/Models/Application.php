<?php

namespace App\Models;

use Illuminate\Database\Eloquent\Casts\Attribute;
use Illuminate\Database\Eloquent\Factories\HasFactory;
use Illuminate\Database\Eloquent\Model;

class Application extends Model
{
    use HasFactory;

    protected $fillable = [
        'user_id',
        'program_id',
        'status',
        'submitted_at',
        'notes',
        'data',
        'current_step',
        'processed_by',
        'processed_at',
    ];

    protected $casts = [
        'submitted_at' => 'datetime',
        'processed_at' => 'datetime',
    ];

    protected function data(): Attribute
    {
        return Attribute::make(
            get: function ($value) {
                $decoded = is_array($value) ? $value : (json_decode((string) $value, true) ?? []);

                foreach (['passport', 'transcript', 'english_test'] as $doc) {
                    $pathKey = "{$doc}_path";
                    $legacyKey = "{$doc}_file_path";
                    if (empty($decoded[$pathKey]) && !empty($decoded[$legacyKey])) {
                        $decoded[$pathKey] = $decoded[$legacyKey];
                    }
                }

                return $decoded;
            },
            set: fn ($value) => is_string($value) ? $value : json_encode($value),
        );
    }

    public function user()
    {
        return $this->belongsTo(User::class);
    }

    public function program()
    {
        return $this->belongsTo(Program::class);
    }

    public function processor()
    {
        return $this->belongsTo(User::class, 'processed_by');
    }

    /**
     * Build a consistent processing-history audit entry for the actor who created/processed the application.
     */
    public static function appendProcessingHistory(array $data, ?User $actor, string $action, string $status): array
    {
        if (! $actor) {
            return $data;
        }

        $history = is_array($data['processing_history'] ?? null) ? $data['processing_history'] : [];
        $history[] = [
            'user_id' => $actor->id,
            'name' => $actor->name,
            'email' => $actor->email,
            'role' => $actor->role,
            'role_label' => $actor->role === 'staff' ? 'Counsellor' : ucfirst((string) $actor->role),
            'title' => $actor->defaultSignatoryTitle(),
            'action' => $action,
            'status' => $status,
            'timestamp' => now()->toIso8601String(),
        ];

        $data['processing_history'] = array_slice($history, -30);

        return $data;
    }
}
