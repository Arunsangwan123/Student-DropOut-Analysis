# Student Dropout Analysis & Prediction System

A modern, full-stack educational analytics platform designed to identify at-risk students, monitor performance, and facilitate early intervention.

## 🚀 Key Features
- **Modern Dashboard**: Real-time analytics, interactive charts, and glassmorphism UI.
- **AI-Powered Predictions**: Analyzes factors like attendance, grades, and family income to predict dropout risks.
- **Student Management**: Complete CRUD with detailed profiles and risk tagging.
- **Attendance & Academic Tracking**: Monitor trends and receive low-performance alerts.
- **Intervention Module**: Track counseling sessions and follow-ups.
- **Role-Based Access**: Admin, Teacher, and Counselor roles with specific permissions.
- **Dark/Light Mode**: Premium design with fluid transitions.

## 🛠 Technology Stack
- **Frontend**: React.js, Tailwind CSS v4, Framer Motion, Recharts, Lucide Icons, Axios.
- **Backend**: Laravel 12 API, SQLite (default for easy setup), Sanctum Authentication.

## 📦 Installation Steps

### Prerequisites
- PHP 8.2+ & Composer
- Node.js & npm

### 1. Backend Setup
```bash
cd backend
composer install
# Create database
New-Item -ItemType File -Path database\database.sqlite -Force
php artisan migrate:fresh --seed
php artisan serve
```

### 2. Frontend Setup
```bash
cd frontend
npm install
npm run dev
```

### 3. Demo Credentials
- **Admin**: `admin@school.edu` / `password`
- **Teacher**: `teacher@school.edu` / `password`
- **Counselor**: `counselor@school.edu` / `password`

## 🎨 Design Philosophy
The system uses a sophisticated **Blue/Purple glassmorphism** theme with high-end animations powered by **Framer Motion**. Every element is designed to feel responsive, premium, and actionable, moving beyond a simple MVP to a production-grade SaaS aesthetic.
