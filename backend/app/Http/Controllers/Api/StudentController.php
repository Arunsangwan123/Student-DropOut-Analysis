<?php

namespace App\Http\Controllers\Api;

use App\Http\Controllers\Controller;
use App\Models\Student;
use Illuminate\Http\Request;
use Illuminate\Support\Facades\Validator;

class StudentController extends Controller
{
    public function index(Request $request)
    {
        $query = Student::with(['counselingSessions.counselor']);

        if ($request->search) {
            $query->where('name', 'regex', '/' . $request->search . '/i')
                  ->orWhere('roll_number', 'regex', '/' . $request->search . '/i');
        }

        if ($request->class) {
            $query->where('class_name', $request->class);
        }

        if ($request->gender) {
            $query->where('gender', $request->gender);
        }

        if ($request->risk) {
            $query->where('risk_level', $request->risk);
        }

        if ($request->boolean('all') || $request->all === 'true') {
            return response()->json($query->get());
        }

        return response()->json($query->paginate($request->per_page ?? 10));
    }

    public function store(Request $request)
    {
        $validator = Validator::make($request->all(), [
            'name' => 'required|string',
            'roll_number' => 'required|unique:students',
            'age' => 'required|integer',
            'gender' => 'required',
            'class_name' => 'required',
            'parent_name' => 'required',
            'parent_contact' => 'required',
            'family_income' => 'required|numeric',
        ]);

        if ($validator->fails()) {
            return response()->json(['errors' => $validator->errors()], 422);
        }

        $student = Student::create($request->all());

        // Notify Admin and Counselor
        $usersToNotify = \App\Models\User::whereIn('role', ['admin', 'counselor'])->get();
        foreach ($usersToNotify as $notifyUser) {
            \App\Models\Notification::create([
                'user_id' => (string) $notifyUser->_id,
                'title' => 'New Student Added',
                'message' => auth()->user()->name . ' added a new student: ' . $student->name,
                'type' => 'info',
                'is_read' => false,
            ]);
        }

        return response()->json($student, 201);
    }

    public function show(Student $student)
    {
        return response()->json($student->load(['counselingSessions.counselor']));
    }

    public function update(Request $request, Student $student)
    {
        $student->update($request->all());

        // Notify Admin and Counselor
        $usersToNotify = \App\Models\User::whereIn('role', ['admin', 'counselor'])->get();
        foreach ($usersToNotify as $notifyUser) {
            \App\Models\Notification::create([
                'user_id' => (string) $notifyUser->_id,
                'title' => 'Student Updated',
                'message' => auth()->user()->name . ' updated student: ' . $student->name,
                'type' => 'info',
                'is_read' => false,
            ]);
        }

        return response()->json($student);
    }

    public function destroy(Student $student)
    {
        $student->delete();
        return response()->json(['message' => 'Deleted']);
    }
}
