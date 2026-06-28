<?php

namespace App\Models;

use MongoDB\Laravel\Eloquent\Model;

class CounselingSession extends Model
{
    protected $fillable = [
        'student_id',
        'counselor_id',
        'notes',
        'remarks',
        'type',
        'session_date',
        'follow_up_date',
        'status',
    ];

    public function student()
    {
        return $this->belongsTo(Student::class);
    }

    public function counselor()
    {
        return $this->belongsTo(User::class, 'counselor_id');
    }
}
