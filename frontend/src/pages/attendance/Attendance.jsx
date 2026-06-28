import { useState } from 'react';
import { motion } from 'framer-motion';
import { CalendarCheck, AlertTriangle, Download, Search, CheckCircle, XCircle } from 'lucide-react';
import { useTheme } from '../../contexts/ThemeContext';
import { BarChart, Bar, XAxis, YAxis, CartesianGrid, Tooltip, ResponsiveContainer, LineChart, Line } from 'recharts';
import toast from 'react-hot-toast';

const attendanceHistory = [
  { month: 'Jan', present: 22, absent: 2, percentage: 91 },
  { month: 'Feb', present: 20, absent: 4, percentage: 83 },
  { month: 'Mar', present: 23, absent: 1, percentage: 96 },
  { month: 'Apr', present: 18, absent: 4, percentage: 82 },
  { month: 'May', present: 21, absent: 3, percentage: 88 },
  { month: 'Jun', present: 19, absent: 5, percentage: 79 },
];

const studentAttendance = [
  { id: 1, name: 'Rahul Kumar', class: '10A', total: 120, present: 86, percentage: 72, status: 'critical' },
  { id: 2, name: 'Priya Sharma', class: '10B', total: 120, present: 110, percentage: 92, status: 'good' },
  { id: 3, name: 'Amit Patel', class: '11A', total: 120, present: 82, percentage: 68, status: 'critical' },
  { id: 4, name: 'Sneha Reddy', class: '9A', total: 120, present: 102, percentage: 85, status: 'good' },
  { id: 5, name: 'Vikram Singh', class: '10A', total: 120, present: 94, percentage: 78, status: 'warning' },
  { id: 6, name: 'Ananya Gupta', class: '9B', total: 120, present: 114, percentage: 95, status: 'good' },
  { id: 7, name: 'Arjun Das', class: '12A', total: 120, present: 72, percentage: 60, status: 'critical' },
  { id: 8, name: 'Kavya Nair', class: '10B', total: 120, present: 106, percentage: 88, status: 'good' },
];

const todayStudents = [
  { id: 1, name: 'Rahul Kumar', roll: 'STU001', class: '10A', present: null },
  { id: 2, name: 'Priya Sharma', roll: 'STU002', class: '10A', present: null },
  { id: 3, name: 'Amit Patel', roll: 'STU003', class: '10A', present: null },
  { id: 4, name: 'Vikram Singh', roll: 'STU005', class: '10A', present: null },
];

export default function Attendance() {
  const { darkMode } = useTheme();
  const [tab, setTab] = useState('overview');
  const [dailyAttendance, setDailyAttendance] = useState(todayStudents);
  const [search, setSearch] = useState('');
  const [selectedClass, setSelectedClass] = useState('10A');

  const markAttendance = (id, present) => {
    setDailyAttendance(dailyAttendance.map(s => s.id === id ? { ...s, present } : s));
  };

  const markAllPresent = () => {
    setDailyAttendance(dailyAttendance.map(s => ({ ...s, present: true })));
    toast.success('All marked present');
  };

  const submitAttendance = () => {
    const unmarked = dailyAttendance.filter(s => s.present === null);
    if (unmarked.length > 0) { toast.error(`${unmarked.length} students not marked`); return; }
    toast.success('Attendance submitted successfully');
  };

  const belowThreshold = studentAttendance.filter(s => s.percentage < 75);

  const tooltipStyle = {
    backgroundColor: darkMode ? '#1a1a36' : '#fff',
    border: `1px solid ${darkMode ? 'rgba(255,255,255,0.1)' : '#e5e7eb'}`,
    borderRadius: '12px',
    color: darkMode ? '#fff' : '#111',
    fontSize: '12px',
  };

  const tabs = [
    { id: 'overview', label: 'Overview' },
    { id: 'daily', label: 'Daily Marking' },
    { id: 'history', label: 'History' },
  ];

  return (
    <div className="space-y-6">
      <div className="flex flex-col md:flex-row md:items-center md:justify-between gap-4">
        <div>
          <h1 className={`text-2xl font-bold ${darkMode ? 'text-white' : 'text-gray-900'}`}>Attendance Management</h1>
          <p className={`text-sm mt-1 ${darkMode ? 'text-gray-400' : 'text-gray-500'}`}>Track and manage student attendance</p>
        </div>
        <button onClick={() => toast.success('Report exported!')}
          className={`flex items-center gap-2 px-4 py-2.5 rounded-xl text-sm font-medium ${darkMode ? 'bg-white/5 text-gray-300 hover:bg-white/10 border border-white/10' : 'bg-white text-gray-700 hover:bg-gray-50 border border-gray-200'} transition-all`}>
          <Download className="w-4 h-4" /> Export Report
        </button>
      </div>

      {/* Tabs */}
      <div className={`flex gap-1 p-1 rounded-xl w-fit ${darkMode ? 'bg-white/5' : 'bg-gray-100'}`}>
        {tabs.map(t => (
          <button key={t.id} onClick={() => setTab(t.id)}
            className={`px-4 py-2 rounded-lg text-sm font-medium transition-all ${tab === t.id ? 'gradient-primary text-white' : darkMode ? 'text-gray-400 hover:text-white' : 'text-gray-600 hover:text-gray-900'}`}>
            {t.label}
          </button>
        ))}
      </div>

      {tab === 'overview' && (
        <motion.div initial={{ opacity: 0 }} animate={{ opacity: 1 }} className="space-y-6">
          {/* Alert Cards */}
          <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
            <div className={`rounded-2xl p-5 ${darkMode ? 'bg-white/[0.03] border border-white/[0.06]' : 'bg-white border border-gray-100'}`}>
              <div className="flex items-center gap-3 mb-2">
                <div className="w-10 h-10 rounded-xl bg-green-500/20 flex items-center justify-center"><CalendarCheck className="w-5 h-5 text-green-400" /></div>
                <div><p className={`text-sm ${darkMode ? 'text-gray-400' : 'text-gray-500'}`}>Today's Attendance</p>
                  <p className={`text-2xl font-bold ${darkMode ? 'text-white' : 'text-gray-900'}`}>87%</p></div>
              </div>
            </div>
            <div className={`rounded-2xl p-5 ${darkMode ? 'bg-white/[0.03] border border-white/[0.06]' : 'bg-white border border-gray-100'}`}>
              <div className="flex items-center gap-3 mb-2">
                <div className="w-10 h-10 rounded-xl bg-yellow-500/20 flex items-center justify-center"><AlertTriangle className="w-5 h-5 text-yellow-400" /></div>
                <div><p className={`text-sm ${darkMode ? 'text-gray-400' : 'text-gray-500'}`}>Below 75%</p>
                  <p className={`text-2xl font-bold ${darkMode ? 'text-white' : 'text-gray-900'}`}>{belowThreshold.length}</p></div>
              </div>
            </div>
            <div className={`rounded-2xl p-5 ${darkMode ? 'bg-white/[0.03] border border-white/[0.06]' : 'bg-white border border-gray-100'}`}>
              <div className="flex items-center gap-3 mb-2">
                <div className="w-10 h-10 rounded-xl bg-blue-500/20 flex items-center justify-center"><CalendarCheck className="w-5 h-5 text-blue-400" /></div>
                <div><p className={`text-sm ${darkMode ? 'text-gray-400' : 'text-gray-500'}`}>Monthly Average</p>
                  <p className={`text-2xl font-bold ${darkMode ? 'text-white' : 'text-gray-900'}`}>85.3%</p></div>
              </div>
            </div>
          </div>

          {/* Chart */}
          <div className={`rounded-2xl p-6 ${darkMode ? 'bg-white/[0.03] border border-white/[0.06]' : 'bg-white border border-gray-100'}`}>
            <h3 className={`text-lg font-semibold mb-4 ${darkMode ? 'text-white' : 'text-gray-900'}`}>Attendance Trends</h3>
            <ResponsiveContainer width="100%" height={300}>
              <BarChart data={attendanceHistory}>
                <CartesianGrid strokeDasharray="3 3" stroke={darkMode ? 'rgba(255,255,255,0.05)' : '#f0f0f0'} />
                <XAxis dataKey="month" stroke={darkMode ? '#555' : '#999'} fontSize={12} />
                <YAxis stroke={darkMode ? '#555' : '#999'} fontSize={12} />
                <Tooltip contentStyle={tooltipStyle} />
                <Bar dataKey="present" fill="#3b82f6" radius={[6, 6, 0, 0]} name="Present" />
                <Bar dataKey="absent" fill="#ef4444" radius={[6, 6, 0, 0]} name="Absent" />
              </BarChart>
            </ResponsiveContainer>
          </div>

          {/* Low Attendance Alerts */}
          <div className={`rounded-2xl p-6 ${darkMode ? 'bg-white/[0.03] border border-white/[0.06]' : 'bg-white border border-gray-100'}`}>
            <h3 className={`text-lg font-semibold mb-4 ${darkMode ? 'text-white' : 'text-gray-900'}`}>Low Attendance Alerts</h3>
            <div className="space-y-3">
              {belowThreshold.map(s => (
                <div key={s.id} className={`flex items-center justify-between p-3 rounded-xl ${darkMode ? 'bg-red-500/5 border border-red-500/10' : 'bg-red-50 border border-red-100'}`}>
                  <div className="flex items-center gap-3">
                    <AlertTriangle className="w-4 h-4 text-red-400" />
                    <div>
                      <p className={`text-sm font-medium ${darkMode ? 'text-white' : 'text-gray-900'}`}>{s.name}</p>
                      <p className={`text-xs ${darkMode ? 'text-gray-400' : 'text-gray-500'}`}>{s.class}</p>
                    </div>
                  </div>
                  <span className="text-sm font-bold text-red-400">{s.percentage}%</span>
                </div>
              ))}
            </div>
          </div>
        </motion.div>
      )}

      {tab === 'daily' && (
        <motion.div initial={{ opacity: 0 }} animate={{ opacity: 1 }} className="space-y-4">
          <div className="flex flex-wrap items-center gap-3">
            <select value={selectedClass} onChange={(e) => setSelectedClass(e.target.value)}
              className={`px-3 py-2 rounded-xl text-sm border ${darkMode ? 'bg-white/5 border-white/10 text-white' : 'bg-white border-gray-200 text-gray-700'}`}>
              {['9A', '9B', '10A', '10B', '11A', '12A'].map(c => <option key={c} value={c}>{c}</option>)}
            </select>
            <button onClick={markAllPresent}
              className="px-3 py-2 rounded-xl text-sm font-medium bg-green-500/20 text-green-400 border border-green-500/30 hover:bg-green-500/30 transition-colors">
              Mark All Present
            </button>
          </div>

          <div className={`rounded-2xl overflow-hidden ${darkMode ? 'bg-white/[0.03] border border-white/[0.06]' : 'bg-white border border-gray-100'}`}>
            <table className="w-full">
              <thead>
                <tr className={`${darkMode ? 'bg-white/[0.03]' : 'bg-gray-50'}`}>
                  {['Student', 'Roll No', 'Status', 'Action'].map(h => (
                    <th key={h} className={`px-5 py-3 text-left text-xs font-semibold uppercase ${darkMode ? 'text-gray-400' : 'text-gray-500'}`}>{h}</th>
                  ))}
                </tr>
              </thead>
              <tbody className={`divide-y ${darkMode ? 'divide-white/[0.04]' : 'divide-gray-100'}`}>
                {dailyAttendance.map(s => (
                  <tr key={s.id} className={`${darkMode ? 'hover:bg-white/[0.03]' : 'hover:bg-gray-50'}`}>
                    <td className={`px-5 py-3 text-sm font-medium ${darkMode ? 'text-white' : 'text-gray-900'}`}>{s.name}</td>
                    <td className={`px-5 py-3 text-sm ${darkMode ? 'text-gray-400' : 'text-gray-500'}`}>{s.roll}</td>
                    <td className="px-5 py-3">
                      {s.present === null ? (
                        <span className="text-xs text-gray-500">Not marked</span>
                      ) : s.present ? (
                        <span className="text-xs font-medium text-green-400 flex items-center gap-1"><CheckCircle className="w-3 h-3" /> Present</span>
                      ) : (
                        <span className="text-xs font-medium text-red-400 flex items-center gap-1"><XCircle className="w-3 h-3" /> Absent</span>
                      )}
                    </td>
                    <td className="px-5 py-3">
                      <div className="flex gap-2">
                        <button onClick={() => markAttendance(s.id, true)}
                          className={`px-3 py-1 rounded-lg text-xs font-medium transition-all ${s.present === true ? 'bg-green-500 text-white' : 'bg-green-500/10 text-green-400 border border-green-500/30 hover:bg-green-500/20'}`}>
                          Present
                        </button>
                        <button onClick={() => markAttendance(s.id, false)}
                          className={`px-3 py-1 rounded-lg text-xs font-medium transition-all ${s.present === false ? 'bg-red-500 text-white' : 'bg-red-500/10 text-red-400 border border-red-500/30 hover:bg-red-500/20'}`}>
                          Absent
                        </button>
                      </div>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>

          <button onClick={submitAttendance}
            className="px-6 py-2.5 rounded-xl text-sm font-medium gradient-primary text-white hover:shadow-lg hover:shadow-primary-500/25 transition-all">
            Submit Attendance
          </button>
        </motion.div>
      )}

      {tab === 'history' && (
        <motion.div initial={{ opacity: 0 }} animate={{ opacity: 1 }}>
          <div className={`rounded-2xl overflow-hidden ${darkMode ? 'bg-white/[0.03] border border-white/[0.06]' : 'bg-white border border-gray-100'}`}>
            <table className="w-full">
              <thead>
                <tr className={`${darkMode ? 'bg-white/[0.03]' : 'bg-gray-50'}`}>
                  {['Student', 'Class', 'Total Days', 'Present', 'Attendance %', 'Status'].map(h => (
                    <th key={h} className={`px-5 py-3 text-left text-xs font-semibold uppercase ${darkMode ? 'text-gray-400' : 'text-gray-500'}`}>{h}</th>
                  ))}
                </tr>
              </thead>
              <tbody className={`divide-y ${darkMode ? 'divide-white/[0.04]' : 'divide-gray-100'}`}>
                {studentAttendance.map(s => (
                  <tr key={s.id} className={`${darkMode ? 'hover:bg-white/[0.03]' : 'hover:bg-gray-50'}`}>
                    <td className={`px-5 py-3 text-sm font-medium ${darkMode ? 'text-white' : 'text-gray-900'}`}>{s.name}</td>
                    <td className={`px-5 py-3 text-sm ${darkMode ? 'text-gray-400' : 'text-gray-500'}`}>{s.class}</td>
                    <td className={`px-5 py-3 text-sm ${darkMode ? 'text-gray-400' : 'text-gray-500'}`}>{s.total}</td>
                    <td className={`px-5 py-3 text-sm ${darkMode ? 'text-gray-400' : 'text-gray-500'}`}>{s.present}</td>
                    <td className="px-5 py-3">
                      <div className="flex items-center gap-2">
                        <div className="w-16 h-1.5 rounded-full bg-gray-700 overflow-hidden">
                          <div className={`h-full rounded-full ${s.percentage >= 85 ? 'bg-green-500' : s.percentage >= 75 ? 'bg-yellow-500' : 'bg-red-500'}`}
                            style={{ width: `${s.percentage}%` }} />
                        </div>
                        <span className="text-sm">{s.percentage}%</span>
                      </div>
                    </td>
                    <td className="px-5 py-3">
                      <span className={`px-2.5 py-0.5 rounded-full text-xs font-medium border
                        ${s.status === 'good' ? 'bg-green-500/20 text-green-400 border-green-500/30' : s.status === 'warning' ? 'bg-yellow-500/20 text-yellow-400 border-yellow-500/30' : 'bg-red-500/20 text-red-400 border-red-500/30'}`}>
                        {s.status}
                      </span>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </motion.div>
      )}
    </div>
  );
}
