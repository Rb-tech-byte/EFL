<?php

namespace App\Models;

use Illuminate\Database\Eloquent\Casts\Attribute;
use Illuminate\Database\Eloquent\Factories\HasFactory;
use Illuminate\Database\Eloquent\Model;

class Application extends Model
{
    use HasFactory;

    protected $fillable = ['user_id', 'program_id', 'status', 'submitted_at', 'notes', 'data', 'current_step'];

    protected $casts = [
        'submitted_at' => 'datetime',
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
}
