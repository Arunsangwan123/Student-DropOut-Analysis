<?php

namespace Database\Seeders;

use App\Models\User;
use App\Models\Student;
use Illuminate\Database\Seeder;
use Illuminate\Support\Facades\Hash;

class DatabaseSeeder extends Seeder
{
    public function run(): void
    {
        // Default Users - Use updateOrCreate to avoid duplicates and prevent wipeouts
        User::updateOrCreate(
            ['email' => 'admin@school.edu'],
            [
                'name' => 'System Admin',
                'password' => Hash::make('password'),
                'role' => 'admin',
            ]
        );

        User::updateOrCreate(
            ['email' => 'teacher@school.edu'],
            [
                'name' => 'Jessica Sharma',
                'password' => Hash::make('password'),
                'role' => 'teacher',
            ]
        );

        User::updateOrCreate(
            ['email' => 'counselor@school.edu'],
            [
                'name' => 'Dr. Michael Brown',
                'password' => Hash::make('password'),
                'role' => 'counselor',
            ]
        );

        // Students
        $students = [
            [
                'name' => 'Rahul Kumar',
                'roll_number' => 'STU001',
                'age' => 16,
                'gender' => 'male',
                'class_name' => '10A',
                'parent_name' => 'Suresh Kumar',
                'parent_contact' => '9876543210',
                'family_income' => 25000,
                'attendance_percentage' => 72,
                'academic_performance' => 65,
                'risk_level' => 'high'
            ],
            [
                'name' => 'Priya Sharma',
                'roll_number' => 'STU002',
                'age' => 15,
                'gender' => 'female',
                'class_name' => '10B',
                'parent_name' => 'Raj Sharma',
                'parent_contact' => '9876543211',
                'family_income' => 45000,
                'attendance_percentage' => 92,
                'academic_performance' => 88,
                'risk_level' => 'low'
            ],
            [
                'name' => 'Amit Patel',
                'roll_number' => 'STU003',
                'age' => 17,
                'gender' => 'male',
                'class_name' => '11A',
                'parent_name' => 'Vijay Patel',
                'parent_contact' => '9876543212',
                'family_income' => 18000,
                'attendance_percentage' => 68,
                'academic_performance' => 52,
                'risk_level' => 'high'
            ],
            [
                'name' => 'Ananya Gupta',
                'roll_number' => 'STU006',
                'age' => 14,
                'gender' => 'female',
                'class_name' => '9B',
                'parent_name' => 'Deepak Gupta',
                'parent_contact' => '9876543215',
                'family_income' => 55000,
                'attendance_percentage' => 95,
                'academic_performance' => 92,
                'risk_level' => 'low'
            ],
        ];

        foreach ($students as $studentData) {
            Student::firstOrCreate(
                ['roll_number' => $studentData['roll_number']],
                $studentData
            );
        }
    }
}
