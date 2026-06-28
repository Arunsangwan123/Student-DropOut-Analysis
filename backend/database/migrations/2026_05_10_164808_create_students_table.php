<?php

use Illuminate\Database\Migrations\Migration;
use Illuminate\Database\Schema\Blueprint;
use Illuminate\Support\Facades\Schema;

return new class extends Migration
{
    /**
     * Run the migrations.
     */
    public function up(): void
    {
        Schema::create('students', function (Blueprint $table) {
            $table->id();
            $table->string('name');
            $table->string('roll_number')->unique();
            $table->integer('age');
            $table->string('gender');
            $table->string('class_name');
            $table->text('address')->nullable();
            $table->string('parent_name');
            $table->string('parent_contact');
            $table->decimal('family_income', 10, 2);
            $table->decimal('attendance_percentage', 5, 2)->default(0);
            $table->decimal('academic_performance', 5, 2)->default(0);
            $table->enum('internet_access', ['yes', 'no'])->default('yes');
            $table->string('health_status')->default('good');
            $table->text('extracurricular')->nullable();
            $table->string('profile_image')->nullable();
            $table->string('risk_level')->default('low'); // low, medium, high
            $table->timestamps();
        });
    }

    /**
     * Reverse the migrations.
     */
    public function down(): void
    {
        Schema::dropIfExists('students');
    }
};
