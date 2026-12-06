<?php

namespace App\Models;

use Illuminate\Database\Eloquent\Factories\HasFactory;
use Illuminate\Database\Eloquent\Model;

class SystemNotification extends Model
{
    use HasFactory;

    protected $fillable = [
        'user_id',
        'sender_id',
        'title',
        'message',
        'type',
        'action_url',
        'is_read',
    ];

    protected $casts = [
        'is_read' => 'boolean',
        'created_at' => 'datetime',
    ];

    public function user()
    {
        return $this->belongsTo(User::class);
    }

    public function sender()
    {
        return $this->belongsTo(User::class, 'sender_id');
    }

    /**
     * Send notification to all admin and staff members.
     */
    public static function notifyStaffAndAdmins(string $title, string $message, string $type = 'system', ?string $actionUrl = null, ?int $senderId = null)
    {
        $recipients = User::whereIn('role', ['admin', 'staff'])->get();
        foreach ($recipients as $recipient) {
            self::create([
                'user_id' => $recipient->id,
                'sender_id' => $senderId,
                'title' => $title,
                'message' => $message,
                'type' => $type,
                'action_url' => $actionUrl,
                'is_read' => false,
            ]);
        }
    }

    /**
     * Send notification to a specific user/student.
     */
    public static function notifyUser(int $userId, string $title, string $message, string $type = 'system', ?string $actionUrl = null, ?int $senderId = null)
    {
        return self::create([
            'user_id' => $userId,
            'sender_id' => $senderId,
            'title' => $title,
            'message' => $message,
            'type' => $type,
            'action_url' => $actionUrl,
            'is_read' => false,
        ]);
    }
}
