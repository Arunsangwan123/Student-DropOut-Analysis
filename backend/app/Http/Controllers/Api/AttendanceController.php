<?php

namespace App\Http\Controllers\Api;

use App\Http\Controllers\Controller;
use Illuminate\Http\Request;

use App\Models\Attendance;
use App\Models\Student;
use App\Models\User;
use App\Models\Notification;

class AttendanceController extends Controller
{
    public function index(Request $request)
    {
        return response()->json(Attendance::with('student')->get());
    }

    public function store(Request $request)
    {
        $request->validate([
            'student_id' => 'required',
            'date' => 'required|date',
            'is_present' => 'required|boolean',
        ]);

        $attendance = Attendance::create($request->all());

        if (!$request->is_present) {
            $absences = Attendance::where('student_id', $request->student_id)
                ->where('is_present', false)
                ->count();
            
            if ($absences >= 3) {
                $student = Student::find($request->student_id);
                $counselors = User::where('role', 'counselor')->get();
                foreach ($counselors as $counselor) {
                    Notification::create([
                        'user_id' => (string) $counselor->_id,
                        'title' => 'Low Attendance Alert',
                        'message' => 'Student ' . $student->name . ' has been absent ' . $absences . ' times.',
                        'type' => 'warning',
                        'is_read' => false,
                    ]);
                }
            }
        }

        return response()->json($attendance, 201);
    }

    public function markAllPresent(Request $request)
    {
        return response()->json(['message' => 'Not implemented'], 501);
    }
}
