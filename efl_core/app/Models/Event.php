<?php

namespace App\Models;

use Illuminate\Database\Eloquent\Model;

class Event extends Model
{
    protected $guarded = [];

    public function getImageAttribute(?string $value): ?string
    {
        return \App\Support\PublicAssetUrl::prefix($value);
    }
}
