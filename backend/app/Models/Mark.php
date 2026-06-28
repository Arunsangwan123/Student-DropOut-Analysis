<?php

namespace App\Models;

use MongoDB\Laravel\Eloquent\Model;

class Mark extends Model
{
    protected $fillable = ['student_id', 'subject', 'marks_obtained', 'total_marks', 'semester'];

    public function student()
    {
        return $this->belongsTo(Student::class);
    }
}
