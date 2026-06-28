<?php

namespace App\Http\Controllers\Api;

use App\Http\Controllers\Controller;
use Illuminate\Http\Request;

use App\Models\Mark;
use App\Models\Student;
use App\Models\User;
use App\Models\Notification;

class AcademicController extends Controller
{
    public function index(Request $request)
    {
        return response()->json(Mark::with('student')->get());
    }

    public function store(Request $request)
    {
        $request->validate([
            'student_id' => 'required',
            'subject' => 'required|string',
            'marks_obtained' => 'required|integer',
            'total_marks' => 'required|integer',
        ]);

        $mark = Mark::create($request->all());

        $percentage = ($mark->marks_obtained / $mark->total_marks) * 100;
        if ($percentage < 40) {
            $student = Student::find($request->student_id);
            $counselors = User::where('role', 'counselor')->get();
            foreach ($counselors as $counselor) {
                Notification::create([
                    'user_id' => (string) $counselor->_id,
                    'title' => 'Low Marks Alert',
                    'message' => 'Student ' . $student->name . ' scored poorly in ' . $mark->subject . ' (' . round($percentage, 2) . '%).',
                    'type' => 'danger',
                    'is_read' => false,
                ]);
            }
        }

        return response()->json($mark, 201);
    }
}
