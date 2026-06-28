import { NavLink } from 'react-router-dom';
import { motion, AnimatePresence } from 'framer-motion';
import {
  LayoutDashboard, Users, CalendarCheck, GraduationCap, AlertTriangle,
  HeartHandshake, FileBarChart, Shield, X, ChevronLeft, Brain
} from 'lucide-react';
import { useTheme } from '../../contexts/ThemeContext';
import { useAuth } from '../../contexts/AuthContext';

const adminItems = [
  { path: '/dashboard', icon: LayoutDashboard, label: 'Dashboard' },
  { path: '/students', icon: Users, label: 'Students' },
  { path: '/admin/teachers', icon: GraduationCap, label: 'Teachers' },
  { path: '/admin/counselors', icon: HeartHandshake, label: 'Counselors' },
  { path: '/analytics', icon: FileBarChart, label: 'Analytics' },
  { path: '/reports', icon: FileBarChart, label: 'Reports' },
  { path: '/notifications', icon: AlertTriangle, label: 'Notifications' },
  { path: '/register', icon: Users, label: 'Create User' },
  { path: '/admin/settings', icon: Shield, label: 'Settings' },
];

const teacherItems = [
  { path: '/dashboard', icon: LayoutDashboard, label: 'Dashboard' },
  { path: '/students', icon: Users, label: 'My Students' },
  { path: '/attendance', icon: CalendarCheck, label: 'Attendance' },
  { path: '/academic', icon: GraduationCap, label: 'Marks' },
  { path: '/reports', icon: FileBarChart, label: 'Reports' },
  { path: '/notifications', icon: AlertTriangle, label: 'Alerts' },
];

const counselorItems = [
  { path: '/dashboard', icon: LayoutDashboard, label: 'Dashboard' },
  { path: '/students', icon: Users, label: 'All Students' },
  { path: '/predictions', icon: AlertTriangle, label: 'High-Risk Students' },
  { path: '/counseling', icon: HeartHandshake, label: 'Counseling Sessions' },
  { path: '/reports', icon: FileBarChart, label: 'Reports' },
];

export default function Sidebar({ isOpen, onClose, collapsed, setCollapsed }) {
  const { darkMode } = useTheme();
  const { user } = useAuth();

  let allItems = teacherItems; // default
  if (user?.role === 'admin') allItems = adminItems;
  if (user?.role === 'counselor') allItems = counselorItems;

  return (
    <>
      {/* Mobile overlay */}
      <AnimatePresence>
        {isOpen && (
          <motion.div
            initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }}
            className="fixed inset-0 bg-black/50 z-40 lg:hidden"
            onClick={onClose}
          />
        )}
      </AnimatePresence>

      {/* Sidebar */}
      <motion.aside
        className={`fixed top-0 left-0 h-full z-50 flex flex-col transition-all duration-300
          ${isOpen ? 'translate-x-0' : '-translate-x-full'} lg:translate-x-0
          ${collapsed ? 'w-20' : 'w-64'}
          ${darkMode
            ? 'bg-dark-900/95 border-r border-white/5'
            : 'bg-white/90 border-r border-gray-200/50'
          } backdrop-blur-xl`}
      >
        {/* Logo */}
        <div className={`flex items-center ${collapsed ? 'justify-center' : 'justify-between'} p-4 h-16`}>
          {!collapsed && (
            <div className="flex items-center gap-2">
              <div className="w-9 h-9 rounded-xl gradient-primary flex items-center justify-center">
                <Brain className="w-5 h-5 text-white" />
              </div>
              <div>
                <h1 className={`text-sm font-bold ${darkMode ? 'text-white' : 'text-gray-900'}`}>
                  SDAPS
                </h1>
                <p className={`text-[10px] ${darkMode ? 'text-gray-500' : 'text-gray-400'}`}>
                  Dropout Analysis
                </p>
              </div>
            </div>
          )}
          {collapsed && (
            <div className="w-9 h-9 rounded-xl gradient-primary flex items-center justify-center">
              <Brain className="w-5 h-5 text-white" />
            </div>
          )}
          <button
            onClick={() => { onClose(); setCollapsed(!collapsed); }}
            className={`hidden lg:flex items-center justify-center w-7 h-7 rounded-lg transition-colors
              ${darkMode ? 'hover:bg-white/10 text-gray-400' : 'hover:bg-gray-100 text-gray-500'}`}
          >
            <ChevronLeft className={`w-4 h-4 transition-transform ${collapsed ? 'rotate-180' : ''}`} />
          </button>
          <button onClick={onClose} className="lg:hidden text-gray-400 hover:text-white">
            <X className="w-5 h-5" />
          </button>
        </div>

        {/* Navigation */}
        <nav className="flex-1 px-3 py-4 space-y-1 overflow-y-auto">
          {allItems.map((item) => (
            <NavLink
              key={item.path}
              to={item.path}
              onClick={onClose}
              className={({ isActive }) =>
                `flex items-center gap-3 px-3 py-2.5 rounded-xl text-sm font-medium transition-all duration-200
                ${collapsed ? 'justify-center' : ''}
                ${isActive
                  ? 'gradient-primary text-white shadow-lg shadow-primary-500/25'
                  : darkMode
                    ? 'text-gray-400 hover:text-white hover:bg-white/5'
                    : 'text-gray-600 hover:text-gray-900 hover:bg-gray-100'
                }`
              }
            >
              <item.icon className="w-5 h-5 flex-shrink-0" />
              {!collapsed && <span>{item.label}</span>}
            </NavLink>
          ))}
        </nav>

        {/* User Info */}
        {!collapsed && user && (
          <div className={`p-4 mx-3 mb-3 rounded-xl ${darkMode ? 'bg-white/5' : 'bg-gray-50'}`}>
            <div className="flex items-center gap-3">
              <div className="w-8 h-8 rounded-lg gradient-accent flex items-center justify-center text-white text-sm font-bold">
                {user.name?.charAt(0)?.toUpperCase()}
              </div>
              <div className="flex-1 min-w-0">
                <p className={`text-sm font-medium truncate ${darkMode ? 'text-white' : 'text-gray-900'}`}>
                  {user.name}
                </p>
                <p className={`text-xs capitalize ${darkMode ? 'text-gray-500' : 'text-gray-400'}`}>
                  {user.role}
                </p>
              </div>
            </div>
          </div>
        )}
      </motion.aside>
    </>
  );
}
