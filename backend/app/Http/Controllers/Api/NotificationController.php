<?php

namespace App\Http\Controllers\Api;

use App\Http\Controllers\Controller;
use Illuminate\Http\Request;

use App\Models\Notification;

class NotificationController extends Controller
{
    public function index(Request $request)
    {
        $user = auth()->user();
        if (!$user) {
            return response()->json([], 401);
        }

        return response()->json(
            Notification::where('user_id', (string) $user->_id)
                ->orderBy('created_at', 'desc')
                ->get()
        );
    }

    public function markAsRead(Request $request, Notification $notification)
    {
        if ($notification->user_id !== (string) auth()->user()->_id) {
            return response()->json(['message' => 'Unauthorized'], 403);
        }

        $notification->update(['is_read' => true]);
        return response()->json($notification);
    }

    public function markAllAsRead(Request $request)
    {
        Notification::where('user_id', (string) auth()->user()->_id)
            ->update(['is_read' => true]);

        return response()->json(['message' => 'All marked as read']);
    }
}
