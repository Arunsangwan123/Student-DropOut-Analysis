<?php

namespace App\Http\Controllers;

use Illuminate\Http\Request;
use App\Models\User;

class FollowController extends Controller
{
    public function follow(User $user)
    {
        if (auth()->id() === $user->id) {
            return response()->json(['error' => 'You cannot follow yourself'], 400);
        }

        auth()->user()->followings()->syncWithoutDetaching([$user->id]);

        return response()->json([
            'status' => 'followed',
            'followers_count' => $user->followers()->count()
        ]);
    }

    public function unfollow(User $user)
    {
        auth()->user()->followings()->detach($user->id);

        return response()->json([
            'status' => 'unfollowed',
            'followers_count' => $user->followers()->count()
        ]);
    }
}
