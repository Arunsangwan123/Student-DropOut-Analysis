<?php

use App\Http\Controllers\Api\AuthController;
use App\Http\Controllers\Api\StudentController;
use App\Http\Controllers\Api\AttendanceController;
use App\Http\Controllers\Api\AcademicController;
use App\Http\Controllers\Api\PredictionController;
use App\Http\Controllers\Api\CounselingController;
use App\Http\Controllers\Api\NotificationController;
use App\Http\Controllers\Api\ReportController;
use App\Http\Controllers\Api\AdminController;
use Illuminate\Http\Request;
use Illuminate\Support\Facades\Route;

// Public routes
Route::post('/login', [AuthController::class, 'login']);

// Protected routes
Route::middleware('auth:sanctum')->group(function () {
    Route::post('/logout', [AuthController::class, 'logout']);
    Route::get('/user', function (Request $request) {
        return $request->user();
    });

    // --- SHARED ROUTES (Admin, Teacher, Counselor) ---
    Route::get('/students', [StudentController::class, 'index']);
    Route::get('/students/{student}', [StudentController::class, 'show']);
    Route::get('/predictions', [PredictionController::class, 'index']);
    Route::get('/predictions/{student}', [PredictionController::class, 'show']);
    Route::get('/reports', [ReportController::class, 'index']);
    Route::post('/reports/generate', [ReportController::class, 'generate']);
    Route::get('/notifications', [NotificationController::class, 'index']);
    Route::post('/notifications/{notification}/read', [NotificationController::class, 'markAsRead']);
    Route::post('/notifications/read-all', [NotificationController::class, 'markAllAsRead']);
    Route::get('/dashboard/stats', [AdminController::class, 'dashboardStats']);
    Route::get('/counseling', [CounselingController::class, 'index']);

    // --- TEACHER & ADMIN ROUTES ---
    Route::middleware('role:admin,teacher')->group(function () {
        Route::post('/students', [StudentController::class, 'store']);
        Route::put('/students/{student}', [StudentController::class, 'update']);
        
        Route::get('/attendance', [AttendanceController::class, 'index']);
        Route::post('/attendance', [AttendanceController::class, 'store']);
        Route::post('/attendance/mark-all', [AttendanceController::class, 'markAllPresent']);

        Route::get('/marks', [AcademicController::class, 'index']);
        Route::post('/marks', [AcademicController::class, 'store']);
    });

    // --- COUNSELOR & ADMIN ROUTES ---
    Route::middleware('role:admin,counselor')->group(function () {
        Route::post('/counseling', [CounselingController::class, 'store']);
        Route::put('/counseling/{session}', [CounselingController::class, 'update']);
    });

    // --- ADMIN ONLY ROUTES ---
    Route::middleware('role:admin')->group(function () {
        Route::post('/register', [AuthController::class, 'register']);
        Route::delete('/students/{student}', [StudentController::class, 'destroy']);
        Route::get('/admin/users', [AdminController::class, 'users']);
        Route::put('/admin/users/{user}', [AdminController::class, 'updateUser']);
        Route::delete('/admin/users/{user}', [AdminController::class, 'destroyUser']);
        Route::get('/admin/logs', [AdminController::class, 'logs']);
    });
});
