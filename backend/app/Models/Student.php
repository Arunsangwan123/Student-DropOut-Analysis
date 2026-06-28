<?php

namespace App\Models;

use Illuminate\Database\Eloquent\Factories\HasFactory;
use MongoDB\Laravel\Eloquent\Model;

class Student extends Model
{
    use HasFactory;

    protected $fillable = [
        'name', 'roll_number', 'age', 'gender', 'class_name', 'address',
        'parent_name', 'parent_contact', 'family_income', 'attendance_percentage',
        'academic_performance', 'internet_access', 'health_status',
        'extracurricular', 'profile_image', 'risk_level'
    ];

    public static function calculateRiskLevel($attendance, $academic)
    {
        $attendance = floatval($attendance);
        $academic = floatval($academic);

        if ($attendance < 75 || $academic < 60) {
            return 'high';
        } elseif ($attendance < 85 || $academic < 75) {
            return 'medium';
        } else {
            return 'low';
        }
    }

    protected static function booted()
    {
        static::saving(function ($student) {
            $student->risk_level = self::calculateRiskLevel(
                $student->attendance_percentage ?? 100,
                $student->academic_performance ?? 100
            );
        });
    }

    public function attendances()
    {
        return $this->hasMany(Attendance::class);
    }

    public function marks()
    {
        return $this->hasMany(Mark::class);
    }

    public function predictions()
    {
        return $this->hasMany(DropoutPrediction::class);
    }

    public function counselingSessions()
    {
        return $this->hasMany(CounselingSession::class);
    }
}
