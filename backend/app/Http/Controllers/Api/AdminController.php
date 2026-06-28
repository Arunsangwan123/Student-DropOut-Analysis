<?php

namespace App\Http\Controllers\Api;

use App\Http\Controllers\Controller;
use App\Models\Student;
use App\Models\User;
use App\Models\Attendance;
use App\Models\CounselingSession;
use Illuminate\Http\Request;

class AdminController extends Controller
{
    public function dashboardStats()
    {
        return response()->json([
            'total_students' => Student::count(),
            'at_risk_students' => Student::where('risk_level', 'high')->count(),
            'avg_attendance' => Student::avg('attendance_percentage') ?? 0,
            'dropout_rate' => 4.2, // Mocked for now
            'active_counseling' => CounselingSession::where('status', 'in-progress')->count(),
        ]);
    }

    public function users()
    {
        return response()->json(User::all());
    }

    public function updateUser(Request $request, User $user)
    {
        $data = $request->validate([
            'name' => 'required|string|max:255',
            'email' => 'required|string|email|max:255|unique:users,email,' . $user->id,
            'role' => 'required|string|in:admin,teacher,counselor',
            'password' => 'nullable|string|min:6'
        ]);

        if (isset($data['password']) && !empty($data['password'])) {
            $data['password'] = \Illuminate\Support\Facades\Hash::make($data['password']);
        } else {
            unset($data['password']);
        }

        $user->update($data);
        return response()->json($user);
    }

    public function destroyUser(User $user)
    {
        $user->delete();
        return response()->json(['message' => 'User deleted successfully']);
    }

    public function logs()
    {
        return response()->json([
            ['id' => 1, 'user' => 'Admin', 'action' => 'System login', 'time' => '5 mins ago'],
            ['id' => 2, 'user' => 'Jessica', 'action' => 'Marked attendance', 'time' => '1 hour ago'],
        ]);
    }
}
