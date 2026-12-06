<?php

namespace App\Models;

use Illuminate\Database\Eloquent\Factories\HasFactory;
use Illuminate\Database\Eloquent\Model;

class Enquiry extends Model
{
    use HasFactory;

    protected $fillable = [
        'user_id',
        'full_name',
        'nationality',
        'country_of_residence',
        'email',
        'dial_code',
        'phone',
        'entry_level',
        'course',
        'intake_date',
        'source',
        'status',
    ];

    public function user()
    {
        return $this->belongsTo(User::class);
    }
}
