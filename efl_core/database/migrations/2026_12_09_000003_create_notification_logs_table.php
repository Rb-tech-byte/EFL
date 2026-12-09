<?php

use Illuminate\Database\Migrations\Migration;
use Illuminate\Database\Schema\Blueprint;
use Illuminate\Support\Facades\Schema;

return new class extends Migration
{
    public function up(): void
    {
        Schema::create('notification_logs', function (Blueprint $table) {
            $table->id();
            $table->string('channel', 20)->default('email')->index(); // email, sms, message
            $table->string('event_type', 80)->index(); // welcome, password_reset, application_accepted, etc.
            $table->string('recipient')->index();
            $table->string('recipient_name')->nullable();
            $table->string('subject')->nullable();
            $table->text('body_preview')->nullable();
            $table->string('status', 20)->default('sent')->index(); // sent, failed, logged
            $table->text('error_message')->nullable();
            $table->json('payload')->nullable();
            $table->foreignId('user_id')->nullable()->constrained()->nullOnDelete();
            $table->timestamps();
        });
    }

    public function down(): void
    {
        Schema::dropIfExists('notification_logs');
    }
};

