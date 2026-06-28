<?php

namespace App\Http\Controllers\Api;

use App\Http\Controllers\Controller;
use Illuminate\Http\Request;

use App\Models\CounselingSession;
use App\Models\Student;
use App\Models\User;
use App\Models\Notification;

class CounselingController extends Controller
{
    public function index(Request $request)
    {
        return response()->json(CounselingSession::with(['student', 'counselor'])->orderBy('created_at', 'desc')->get());
    }

    public function store(Request $request)
    {
        $request->validate([
            'student_id' => 'required',
            'notes' => 'required|string',
            'type' => 'required|string',
            'session_date' => 'required|date',
            'remarks' => 'nullable|string',
            'follow_up_date' => 'nullable|date',
        ]);

        $data = $request->all();
        $data['counselor_id'] = (string) (auth()->user()->_id ?? User::where('role', 'counselor')->first()->_id);
        $data['status'] = 'in-progress';

        $session = CounselingSession::create($data);

        $student = Student::find($request->student_id);
        $usersToNotify = User::whereIn('role', ['admin', 'teacher'])->get();
        foreach ($usersToNotify as $notifyUser) {
            Notification::create([
                'user_id' => (string) $notifyUser->_id,
                'title' => 'Counseling Session Scheduled',
                'message' => 'A counseling session has been scheduled for student: ' . $student->name,
                'type' => 'info',
                'is_read' => false,
            ]);
        }

        return response()->json($session->load(['student', 'counselor']), 201);
    }

    public function update(Request $request, $id)
    {
        $session = CounselingSession::findOrFail($id);

        $request->validate([
            'remarks' => 'nullable|string',
            'status' => 'nullable|string',
            'follow_up_date' => 'nullable|date',
        ]);

        if ($request->has('remarks')) {
            $session->remarks = $request->remarks;
        }
        if ($request->has('follow_up_date')) {
            $session->follow_up_date = $request->follow_up_date;
        }

        // Set status - explicit status takes priority
        if ($request->status) {
            $session->status = $request->status;
        } elseif ($session->follow_up_date) {
            $session->status = 'follow-up';
        } elseif ($request->has('remarks') && $request->remarks) {
            $session->status = 'completed';
        }

        $session->save();

        $student = Student::find($session->student_id);
        $counselorName = auth()->user()->name ?? 'Counselor';

        $notifTitle = $request->status === 'completed' ? 'Counseling Session Closed' : 'Counseling Remarks Updated';
        $notifMessage = $request->status === 'completed'
            ? 'Counselor ' . $counselorName . ' closed the session for ' . $student->name
            : 'Counselor ' . $counselorName . ' updated remarks for ' . $student->name . ': ' . $session->remarks;

        $usersToNotify = User::whereIn('role', ['admin', 'teacher'])->get();
        foreach ($usersToNotify as $notifyUser) {
            Notification::create([
                'user_id' => (string) $notifyUser->_id,
                'title' => $notifTitle,
                'message' => $notifMessage,
                'type' => 'success',
                'is_read' => false,
            ]);
        }

        return response()->json($session->load(['student', 'counselor']));
    }
}
