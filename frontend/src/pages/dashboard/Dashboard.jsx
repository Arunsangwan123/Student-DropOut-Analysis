import { useState, useEffect } from 'react';
import { motion } from 'framer-motion';
import ReactCountUp from 'react-countup';

// Handle potential double default export from react-countup in some build environments
const CountUp = ReactCountUp.default || ReactCountUp;

import {
  Users, AlertTriangle, CalendarCheck, TrendingDown, HeartHandshake,
  ArrowUpRight, ArrowDownRight, Activity
} from 'lucide-react';
import { useTheme } from '../../contexts/ThemeContext';
import { useAuth } from '../../contexts/AuthContext';
import {
  AreaChart, Area, BarChart, Bar, PieChart, Pie, Cell, LineChart, Line,
  XAxis, YAxis, CartesianGrid, Tooltip, ResponsiveContainer, Legend
} from 'recharts';

const attendanceData = [
  { month: 'Jan', attendance: 92, dropout: 2 },
  { month: 'Feb', attendance: 89, dropout: 3 },
  { month: 'Mar', attendance: 85, dropout: 5 },
  { month: 'Apr', attendance: 88, dropout: 4 },
  { month: 'May', attendance: 91, dropout: 2 },
  { month: 'Jun', attendance: 87, dropout: 6 },
  { month: 'Jul', attendance: 83, dropout: 8 },
  { month: 'Aug', attendance: 90, dropout: 3 },
  { month: 'Sep', attendance: 93, dropout: 1 },
  { month: 'Oct', attendance: 86, dropout: 5 },
  { month: 'Nov', attendance: 88, dropout: 4 },
  { month: 'Dec', attendance: 91, dropout: 2 },
];

const performanceData = [
  { subject: 'Math', avg: 72, pass: 85 },
  { subject: 'Science', avg: 68, pass: 78 },
  { subject: 'English', avg: 75, pass: 90 },
  { subject: 'History', avg: 70, pass: 82 },
  { subject: 'CS', avg: 80, pass: 92 },
];

const genderDropout = [
  { name: 'Male', value: 62, color: '#3b82f6' },
  { name: 'Female', value: 38, color: '#a855f7' },
];

const riskDistribution = [
  { name: 'Low Risk', value: 65, color: '#10b981' },
  { name: 'Medium Risk', value: 25, color: '#f59e0b' },
  { name: 'High Risk', value: 10, color: '#ef4444' },
];

const monthlyComparison = [
  { month: 'Jan', current: 95, previous: 92 },
  { month: 'Feb', current: 93, previous: 89 },
  { month: 'Mar', current: 90, previous: 85 },
  { month: 'Apr', current: 92, previous: 88 },
  { month: 'May', current: 94, previous: 91 },
  { month: 'Jun', current: 89, previous: 87 },
];

export default function Dashboard() {
  const { darkMode } = useTheme();
  const { user } = useAuth();
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const t = setTimeout(() => setLoading(false), 800);
    return () => clearTimeout(t);
  }, []);

  let stats = [];
  if (user?.role === 'teacher') {
    stats = [
      { icon: Users, label: 'My Students', value: 120, change: '+5', positive: true, gradient: 'from-blue-500 to-cyan-500' },
      { icon: AlertTriangle, label: 'High-Risk Students', value: 12, change: '-2', positive: true, gradient: 'from-red-500 to-orange-500' },
      { icon: CalendarCheck, label: 'Class Attendance', value: 92.5, suffix: '%', change: '+1.5%', positive: true, gradient: 'from-green-500 to-emerald-500' },
      { icon: TrendingDown, label: 'Weak Students', value: 15, change: '-3', positive: true, gradient: 'from-purple-500 to-pink-500' },
      { icon: Activity, label: 'Pending Alerts', value: 8, change: '+2', positive: false, gradient: 'from-amber-500 to-yellow-500' },
    ];
  } else if (user?.role === 'counselor') {
    stats = [
      { icon: AlertTriangle, label: 'High-Risk Students', value: 186, change: '-8', positive: true, gradient: 'from-red-500 to-orange-500' },
      { icon: HeartHandshake, label: 'Pending Sessions', value: 24, change: '+5', positive: false, gradient: 'from-blue-500 to-cyan-500' },
      { icon: CalendarCheck, label: 'Follow-ups', value: 15, change: '+3', positive: false, gradient: 'from-amber-500 to-yellow-500' },
      { icon: Activity, label: 'Improvement Rate', value: 68.5, suffix: '%', change: '+4.2%', positive: true, gradient: 'from-green-500 to-emerald-500' },
    ];
  } else {
    // Admin default
    stats = [
      { icon: Users, label: 'Total Students', value: 2547, change: '+12%', positive: true, gradient: 'from-blue-500 to-cyan-500' },
      { icon: AlertTriangle, label: 'At-Risk Students', value: 186, change: '-8%', positive: true, gradient: 'from-red-500 to-orange-500' },
      { icon: CalendarCheck, label: 'Avg Attendance', value: 87.5, suffix: '%', change: '+3.2%', positive: true, gradient: 'from-green-500 to-emerald-500' },
      { icon: TrendingDown, label: 'Dropout Rate', value: 4.2, suffix: '%', change: '-1.5%', positive: true, gradient: 'from-purple-500 to-pink-500' },
      { icon: HeartHandshake, label: 'Active Counseling', value: 42, change: '+5', positive: false, gradient: 'from-amber-500 to-yellow-500' },
    ];
  }

  const containerVariants = {
    hidden: { opacity: 0 },
    visible: { opacity: 1, transition: { staggerChildren: 0.1 } }
  };
  const itemVariants = {
    hidden: { opacity: 0, y: 20 },
    visible: { opacity: 1, y: 0 }
  };

  const tooltipStyle = {
    backgroundColor: darkMode ? '#1a1a36' : '#fff',
    border: `1px solid ${darkMode ? 'rgba(255,255,255,0.1)' : '#e5e7eb'}`,
    borderRadius: '12px',
    color: darkMode ? '#fff' : '#111',
    fontSize: '12px',
  };

  if (loading) {
    return (
      <div className="space-y-6">
        <div className="grid grid-cols-1 md:grid-cols-2 xl:grid-cols-5 gap-4">
          {[...Array(5)].map((_, i) => (
            <div key={i} className="skeleton h-32 rounded-2xl" />
          ))}
        </div>
        <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
          {[...Array(4)].map((_, i) => (
            <div key={i} className="skeleton h-80 rounded-2xl" />
          ))}
        </div>
      </div>
    );
  }

  return (
    <motion.div variants={containerVariants} initial="hidden" animate="visible" className="space-y-6">
      {/* Header */}
      <div className="flex flex-col md:flex-row md:items-center md:justify-between gap-4">
        <div>
          <h1 className={`text-2xl font-bold ${darkMode ? 'text-white' : 'text-gray-900'}`}>
            Dashboard Overview
          </h1>
          <p className={`text-sm mt-1 ${darkMode ? 'text-gray-400' : 'text-gray-500'}`}>
            Monitor student performance and dropout risk analytics
          </p>
        </div>
        <div className="flex items-center gap-2">
          <select className={`px-3 py-2 rounded-xl text-sm border ${darkMode ? 'bg-white/5 border-white/10 text-white' : 'bg-white border-gray-200 text-gray-700'}`}>
            <option>This Month</option>
            <option>Last Month</option>
            <option>This Year</option>
          </select>
        </div>
      </div>

      {/* Stats Cards */}
      <div className="grid grid-cols-1 md:grid-cols-2 xl:grid-cols-5 gap-4">
        {stats.map((stat, i) => (
          <motion.div
            key={stat.label}
            variants={itemVariants}
            whileHover={{ y: -4, transition: { duration: 0.2 } }}
            className={`relative overflow-hidden rounded-2xl p-5 transition-all
              ${darkMode ? 'bg-white/[0.03] border border-white/[0.06]' : 'bg-white border border-gray-100 shadow-sm'}`}
          >
            <div className={`absolute top-0 right-0 w-24 h-24 rounded-full bg-gradient-to-br ${stat.gradient} opacity-10 -translate-y-6 translate-x-6`} />
            <div className={`w-10 h-10 rounded-xl bg-gradient-to-br ${stat.gradient} flex items-center justify-center mb-3`}>
              <stat.icon className="w-5 h-5 text-white" />
            </div>
            <p className={`text-sm ${darkMode ? 'text-gray-400' : 'text-gray-500'}`}>{stat.label}</p>
            <div className="flex items-end gap-2 mt-1">
              <h3 className={`text-2xl font-bold ${darkMode ? 'text-white' : 'text-gray-900'}`}>
                <CountUp end={stat.value} decimals={stat.suffix === '%' ? 1 : 0} duration={2} delay={i * 0.1} />
                {stat.suffix || ''}
              </h3>
              <span className={`text-xs font-medium flex items-center gap-0.5 mb-1
                ${stat.positive ? 'text-green-400' : 'text-red-400'}`}>
                {stat.positive ? <ArrowUpRight className="w-3 h-3" /> : <ArrowDownRight className="w-3 h-3" />}
                {stat.change}
              </span>
            </div>
          </motion.div>
        ))}
      </div>

      {/* Charts Row 1 */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        {/* Attendance Trends */}
        <motion.div variants={itemVariants}
          className={`rounded-2xl p-6 ${darkMode ? 'bg-white/[0.03] border border-white/[0.06]' : 'bg-white border border-gray-100 shadow-sm'}`}>
          <div className="flex items-center justify-between mb-6">
            <div>
              <h3 className={`text-lg font-semibold ${darkMode ? 'text-white' : 'text-gray-900'}`}>Attendance Trends</h3>
              <p className={`text-sm ${darkMode ? 'text-gray-400' : 'text-gray-500'}`}>Monthly attendance & dropout rate</p>
            </div>
            <Activity className={`w-5 h-5 ${darkMode ? 'text-gray-500' : 'text-gray-400'}`} />
          </div>
          <ResponsiveContainer width="100%" height={280}>
            <AreaChart data={attendanceData}>
              <defs>
                <linearGradient id="gradAttendance" x1="0" y1="0" x2="0" y2="1">
                  <stop offset="5%" stopColor="#3b82f6" stopOpacity={0.3} />
                  <stop offset="95%" stopColor="#3b82f6" stopOpacity={0} />
                </linearGradient>
                <linearGradient id="gradDropout" x1="0" y1="0" x2="0" y2="1">
                  <stop offset="5%" stopColor="#ef4444" stopOpacity={0.3} />
                  <stop offset="95%" stopColor="#ef4444" stopOpacity={0} />
                </linearGradient>
              </defs>
              <CartesianGrid strokeDasharray="3 3" stroke={darkMode ? 'rgba(255,255,255,0.05)' : '#f0f0f0'} />
              <XAxis dataKey="month" stroke={darkMode ? '#555' : '#999'} fontSize={12} />
              <YAxis stroke={darkMode ? '#555' : '#999'} fontSize={12} />
              <Tooltip contentStyle={tooltipStyle} />
              <Legend />
              <Area type="monotone" dataKey="attendance" stroke="#3b82f6" fill="url(#gradAttendance)" strokeWidth={2} name="Attendance %" />
              <Area type="monotone" dataKey="dropout" stroke="#ef4444" fill="url(#gradDropout)" strokeWidth={2} name="Dropout Count" />
            </AreaChart>
          </ResponsiveContainer>
        </motion.div>

        {/* Performance by Subject */}
        <motion.div variants={itemVariants}
          className={`rounded-2xl p-6 ${darkMode ? 'bg-white/[0.03] border border-white/[0.06]' : 'bg-white border border-gray-100 shadow-sm'}`}>
          <div className="flex items-center justify-between mb-6">
            <div>
              <h3 className={`text-lg font-semibold ${darkMode ? 'text-white' : 'text-gray-900'}`}>Subject Performance</h3>
              <p className={`text-sm ${darkMode ? 'text-gray-400' : 'text-gray-500'}`}>Average marks & pass rate</p>
            </div>
          </div>
          <ResponsiveContainer width="100%" height={280}>
            <BarChart data={performanceData}>
              <CartesianGrid strokeDasharray="3 3" stroke={darkMode ? 'rgba(255,255,255,0.05)' : '#f0f0f0'} />
              <XAxis dataKey="subject" stroke={darkMode ? '#555' : '#999'} fontSize={12} />
              <YAxis stroke={darkMode ? '#555' : '#999'} fontSize={12} />
              <Tooltip contentStyle={tooltipStyle} />
              <Legend />
              <Bar dataKey="avg" fill="#3b82f6" radius={[6, 6, 0, 0]} name="Avg Marks" />
              <Bar dataKey="pass" fill="#a855f7" radius={[6, 6, 0, 0]} name="Pass Rate %" />
            </BarChart>
          </ResponsiveContainer>
        </motion.div>
      </div>

      {/* Charts Row 2 */}
      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        {/* Gender Dropout */}
        <motion.div variants={itemVariants}
          className={`rounded-2xl p-6 ${darkMode ? 'bg-white/[0.03] border border-white/[0.06]' : 'bg-white border border-gray-100 shadow-sm'}`}>
          <h3 className={`text-lg font-semibold mb-6 ${darkMode ? 'text-white' : 'text-gray-900'}`}>Gender-wise Dropout</h3>
          <ResponsiveContainer width="100%" height={220}>
            <PieChart>
              <Pie data={genderDropout} cx="50%" cy="50%" innerRadius={55} outerRadius={85} paddingAngle={5} dataKey="value">
                {genderDropout.map((entry, i) => <Cell key={i} fill={entry.color} />)}
              </Pie>
              <Tooltip contentStyle={tooltipStyle} />
              <Legend />
            </PieChart>
          </ResponsiveContainer>
        </motion.div>

        {/* Risk Distribution */}
        <motion.div variants={itemVariants}
          className={`rounded-2xl p-6 ${darkMode ? 'bg-white/[0.03] border border-white/[0.06]' : 'bg-white border border-gray-100 shadow-sm'}`}>
          <h3 className={`text-lg font-semibold mb-6 ${darkMode ? 'text-white' : 'text-gray-900'}`}>Risk Distribution</h3>
          <ResponsiveContainer width="100%" height={220}>
            <PieChart>
              <Pie data={riskDistribution} cx="50%" cy="50%" innerRadius={55} outerRadius={85} paddingAngle={5} dataKey="value">
                {riskDistribution.map((entry, i) => <Cell key={i} fill={entry.color} />)}
              </Pie>
              <Tooltip contentStyle={tooltipStyle} />
              <Legend />
            </PieChart>
          </ResponsiveContainer>
        </motion.div>

        {/* Monthly Comparison */}
        <motion.div variants={itemVariants}
          className={`rounded-2xl p-6 ${darkMode ? 'bg-white/[0.03] border border-white/[0.06]' : 'bg-white border border-gray-100 shadow-sm'}`}>
          <h3 className={`text-lg font-semibold mb-6 ${darkMode ? 'text-white' : 'text-gray-900'}`}>Year Comparison</h3>
          <ResponsiveContainer width="100%" height={220}>
            <LineChart data={monthlyComparison}>
              <CartesianGrid strokeDasharray="3 3" stroke={darkMode ? 'rgba(255,255,255,0.05)' : '#f0f0f0'} />
              <XAxis dataKey="month" stroke={darkMode ? '#555' : '#999'} fontSize={12} />
              <YAxis stroke={darkMode ? '#555' : '#999'} fontSize={12} />
              <Tooltip contentStyle={tooltipStyle} />
              <Legend />
              <Line type="monotone" dataKey="current" stroke="#3b82f6" strokeWidth={2} dot={{ r: 4 }} name="2024" />
              <Line type="monotone" dataKey="previous" stroke="#a855f7" strokeWidth={2} dot={{ r: 4 }} name="2023" />
            </LineChart>
          </ResponsiveContainer>
        </motion.div>
      </div>

      {/* Recent Activity */}
      <motion.div variants={itemVariants}
        className={`rounded-2xl p-6 ${darkMode ? 'bg-white/[0.03] border border-white/[0.06]' : 'bg-white border border-gray-100 shadow-sm'}`}>
        <h3 className={`text-lg font-semibold mb-4 ${darkMode ? 'text-white' : 'text-gray-900'}`}>Recent Activity</h3>
        <div className="space-y-3">
          {[
            { action: 'High risk alert generated for Rahul Kumar', time: '5 min ago', type: 'danger' },
            { action: 'Counseling session completed with Priya Sharma', time: '1 hour ago', type: 'success' },
            { action: 'Monthly attendance report generated', time: '2 hours ago', type: 'info' },
            { action: 'New student Amit Patel enrolled in Class 10A', time: '3 hours ago', type: 'info' },
            { action: 'Performance alert: 8 students below passing grade', time: '5 hours ago', type: 'warning' },
          ].map((item, i) => (
            <motion.div key={i} initial={{ opacity: 0, x: -20 }} animate={{ opacity: 1, x: 0 }} transition={{ delay: i * 0.1 }}
              className={`flex items-center gap-3 p-3 rounded-xl transition-colors
                ${darkMode ? 'hover:bg-white/5' : 'hover:bg-gray-50'}`}>
              <div className={`w-2 h-2 rounded-full flex-shrink-0 ${
                item.type === 'danger' ? 'bg-red-500' : item.type === 'success' ? 'bg-green-500' : item.type === 'warning' ? 'bg-yellow-500' : 'bg-blue-500'
              }`} />
              <p className={`text-sm flex-1 ${darkMode ? 'text-gray-300' : 'text-gray-700'}`}>{item.action}</p>
              <span className={`text-xs ${darkMode ? 'text-gray-500' : 'text-gray-400'}`}>{item.time}</span>
            </motion.div>
          ))}
        </div>
      </motion.div>
    </motion.div>
  );
}
