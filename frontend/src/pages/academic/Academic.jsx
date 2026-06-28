import { useState } from 'react';
import { motion } from 'framer-motion';
import { GraduationCap, TrendingUp, TrendingDown, Plus, X } from 'lucide-react';
import { useTheme } from '../../contexts/ThemeContext';
import { BarChart, Bar, LineChart, Line, XAxis, YAxis, CartesianGrid, Tooltip, ResponsiveContainer, Legend, RadarChart, Radar, PolarGrid, PolarAngleAxis, PolarRadiusAxis } from 'recharts';
import toast from 'react-hot-toast';

const subjectPerformance = [
  { subject: 'Mathematics', avg: 72, highest: 98, lowest: 32, pass: 78 },
  { subject: 'Science', avg: 68, highest: 95, lowest: 28, pass: 75 },
  { subject: 'English', avg: 75, highest: 97, lowest: 40, pass: 85 },
  { subject: 'History', avg: 70, highest: 92, lowest: 35, pass: 80 },
  { subject: 'Computer Sci', avg: 80, highest: 100, lowest: 45, pass: 90 },
  { subject: 'Physics', avg: 65, highest: 94, lowest: 25, pass: 72 },
];

const marksTrend = [
  { semester: 'Sem 1', math: 70, science: 65, english: 72, cs: 78 },
  { semester: 'Sem 2', math: 73, science: 68, english: 75, cs: 80 },
  { semester: 'Sem 3', math: 68, science: 62, english: 78, cs: 82 },
  { semester: 'Sem 4', math: 75, science: 70, english: 74, cs: 85 },
  { semester: 'Sem 5', math: 72, science: 72, english: 80, cs: 88 },
];

const radarData = [
  { subject: 'Math', A: 72, fullMark: 100 },
  { subject: 'Science', A: 68, fullMark: 100 },
  { subject: 'English', A: 75, fullMark: 100 },
  { subject: 'History', A: 70, fullMark: 100 },
  { subject: 'CS', A: 80, fullMark: 100 },
  { subject: 'Physics', A: 65, fullMark: 100 },
];

const decliningStudents = [
  { id: 1, name: 'Rahul Kumar', class: '10A', prev: 72, current: 55, change: -17 },
  { id: 2, name: 'Amit Patel', class: '11A', prev: 65, current: 48, change: -17 },
  { id: 3, name: 'Arjun Das', class: '12A', prev: 58, current: 42, change: -16 },
  { id: 4, name: 'Vikram Singh', class: '10A', prev: 75, current: 62, change: -13 },
];

export default function Academic() {
  const { darkMode } = useTheme();
  const [showAddMarks, setShowAddMarks] = useState(false);
  const [marksForm, setMarksForm] = useState({ student: '', subject: '', marks: '', total: '100' });

  const tooltipStyle = {
    backgroundColor: darkMode ? '#1a1a36' : '#fff',
    border: `1px solid ${darkMode ? 'rgba(255,255,255,0.1)' : '#e5e7eb'}`,
    borderRadius: '12px', color: darkMode ? '#fff' : '#111', fontSize: '12px',
  };

  const handleAddMarks = () => {
    if (!marksForm.student || !marksForm.subject || !marksForm.marks) {
      toast.error('Fill all fields'); return;
    }
    toast.success('Marks added successfully');
    setShowAddMarks(false);
    setMarksForm({ student: '', subject: '', marks: '', total: '100' });
  };

  return (
    <div className="space-y-6">
      <div className="flex flex-col md:flex-row md:items-center md:justify-between gap-4">
        <div>
          <h1 className={`text-2xl font-bold ${darkMode ? 'text-white' : 'text-gray-900'}`}>Academic Performance</h1>
          <p className={`text-sm mt-1 ${darkMode ? 'text-gray-400' : 'text-gray-500'}`}>Subject-wise performance analysis</p>
        </div>
        <button onClick={() => setShowAddMarks(true)}
          className="flex items-center gap-2 px-4 py-2.5 rounded-xl gradient-primary text-white font-medium text-sm hover:shadow-lg transition-all">
          <Plus className="w-4 h-4" /> Add Marks
        </button>
      </div>

      {/* Stats */}
      <div className="grid grid-cols-1 md:grid-cols-4 gap-4">
        {[
          { label: 'Class Average', value: '71.7%', icon: GraduationCap, color: 'from-blue-500 to-cyan-500' },
          { label: 'Pass Rate', value: '80%', icon: TrendingUp, color: 'from-green-500 to-emerald-500' },
          { label: 'Failing Students', value: '24', icon: TrendingDown, color: 'from-red-500 to-orange-500' },
          { label: 'Top Performer', value: '98/100', icon: GraduationCap, color: 'from-purple-500 to-pink-500' },
        ].map(s => (
          <motion.div key={s.label} whileHover={{ y: -4 }}
            className={`rounded-2xl p-5 ${darkMode ? 'bg-white/[0.03] border border-white/[0.06]' : 'bg-white border border-gray-100'}`}>
            <div className={`w-10 h-10 rounded-xl bg-gradient-to-br ${s.color} flex items-center justify-center mb-3`}>
              <s.icon className="w-5 h-5 text-white" />
            </div>
            <p className={`text-sm ${darkMode ? 'text-gray-400' : 'text-gray-500'}`}>{s.label}</p>
            <p className={`text-2xl font-bold mt-1 ${darkMode ? 'text-white' : 'text-gray-900'}`}>{s.value}</p>
          </motion.div>
        ))}
      </div>

      {/* Charts */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        <div className={`rounded-2xl p-6 ${darkMode ? 'bg-white/[0.03] border border-white/[0.06]' : 'bg-white border border-gray-100'}`}>
          <h3 className={`text-lg font-semibold mb-4 ${darkMode ? 'text-white' : 'text-gray-900'}`}>Subject Performance Comparison</h3>
          <ResponsiveContainer width="100%" height={300}>
            <BarChart data={subjectPerformance}>
              <CartesianGrid strokeDasharray="3 3" stroke={darkMode ? 'rgba(255,255,255,0.05)' : '#f0f0f0'} />
              <XAxis dataKey="subject" stroke={darkMode ? '#555' : '#999'} fontSize={11} />
              <YAxis stroke={darkMode ? '#555' : '#999'} fontSize={12} />
              <Tooltip contentStyle={tooltipStyle} />
              <Legend />
              <Bar dataKey="avg" fill="#3b82f6" radius={[4, 4, 0, 0]} name="Average" />
              <Bar dataKey="highest" fill="#10b981" radius={[4, 4, 0, 0]} name="Highest" />
              <Bar dataKey="lowest" fill="#ef4444" radius={[4, 4, 0, 0]} name="Lowest" />
            </BarChart>
          </ResponsiveContainer>
        </div>

        <div className={`rounded-2xl p-6 ${darkMode ? 'bg-white/[0.03] border border-white/[0.06]' : 'bg-white border border-gray-100'}`}>
          <h3 className={`text-lg font-semibold mb-4 ${darkMode ? 'text-white' : 'text-gray-900'}`}>Marks Trend Over Time</h3>
          <ResponsiveContainer width="100%" height={300}>
            <LineChart data={marksTrend}>
              <CartesianGrid strokeDasharray="3 3" stroke={darkMode ? 'rgba(255,255,255,0.05)' : '#f0f0f0'} />
              <XAxis dataKey="semester" stroke={darkMode ? '#555' : '#999'} fontSize={12} />
              <YAxis stroke={darkMode ? '#555' : '#999'} fontSize={12} />
              <Tooltip contentStyle={tooltipStyle} />
              <Legend />
              <Line type="monotone" dataKey="math" stroke="#3b82f6" strokeWidth={2} name="Math" />
              <Line type="monotone" dataKey="science" stroke="#10b981" strokeWidth={2} name="Science" />
              <Line type="monotone" dataKey="english" stroke="#f59e0b" strokeWidth={2} name="English" />
              <Line type="monotone" dataKey="cs" stroke="#a855f7" strokeWidth={2} name="CS" />
            </LineChart>
          </ResponsiveContainer>
        </div>
      </div>

      {/* Radar + Declining */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        <div className={`rounded-2xl p-6 ${darkMode ? 'bg-white/[0.03] border border-white/[0.06]' : 'bg-white border border-gray-100'}`}>
          <h3 className={`text-lg font-semibold mb-4 ${darkMode ? 'text-white' : 'text-gray-900'}`}>Performance Radar</h3>
          <ResponsiveContainer width="100%" height={300}>
            <RadarChart data={radarData}>
              <PolarGrid stroke={darkMode ? 'rgba(255,255,255,0.1)' : '#e5e7eb'} />
              <PolarAngleAxis dataKey="subject" tick={{ fill: darkMode ? '#888' : '#666', fontSize: 12 }} />
              <PolarRadiusAxis tick={{ fill: darkMode ? '#555' : '#999', fontSize: 10 }} />
              <Radar name="Average" dataKey="A" stroke="#3b82f6" fill="#3b82f6" fillOpacity={0.3} />
            </RadarChart>
          </ResponsiveContainer>
        </div>

        <div className={`rounded-2xl p-6 ${darkMode ? 'bg-white/[0.03] border border-white/[0.06]' : 'bg-white border border-gray-100'}`}>
          <h3 className={`text-lg font-semibold mb-4 ${darkMode ? 'text-white' : 'text-gray-900'}`}>Declining Performance Students</h3>
          <div className="space-y-3">
            {decliningStudents.map(s => (
              <div key={s.id} className={`flex items-center justify-between p-3 rounded-xl ${darkMode ? 'bg-red-500/5 border border-red-500/10' : 'bg-red-50 border border-red-100'}`}>
                <div>
                  <p className={`text-sm font-medium ${darkMode ? 'text-white' : 'text-gray-900'}`}>{s.name}</p>
                  <p className={`text-xs ${darkMode ? 'text-gray-500' : 'text-gray-400'}`}>{s.class}</p>
                </div>
                <div className="text-right">
                  <p className="text-sm text-red-400 font-bold flex items-center gap-1"><TrendingDown className="w-3 h-3" />{s.change}%</p>
                  <p className={`text-xs ${darkMode ? 'text-gray-500' : 'text-gray-400'}`}>{s.prev}% → {s.current}%</p>
                </div>
              </div>
            ))}
          </div>
        </div>
      </div>

      {/* Add Marks Modal */}
      {showAddMarks && (
        <motion.div initial={{ opacity: 0 }} animate={{ opacity: 1 }}
          className="fixed inset-0 bg-black/60 backdrop-blur-sm z-50 flex items-center justify-center p-4" onClick={() => setShowAddMarks(false)}>
          <motion.div initial={{ scale: 0.95 }} animate={{ scale: 1 }} onClick={(e) => e.stopPropagation()}
            className={`w-full max-w-md rounded-2xl ${darkMode ? 'bg-dark-800 border border-white/10' : 'bg-white'} p-6`}>
            <div className="flex items-center justify-between mb-6">
              <h2 className={`text-xl font-bold ${darkMode ? 'text-white' : 'text-gray-900'}`}>Add Marks</h2>
              <button onClick={() => setShowAddMarks(false)} className={`p-2 rounded-xl ${darkMode ? 'hover:bg-white/10' : 'hover:bg-gray-100'}`}><X className="w-5 h-5" /></button>
            </div>
            <div className="space-y-4">
              {[
                { key: 'student', label: 'Student', placeholder: 'Student name' },
                { key: 'subject', label: 'Subject', placeholder: 'Subject name' },
                { key: 'marks', label: 'Marks Obtained', placeholder: 'e.g. 85' },
                { key: 'total', label: 'Total Marks', placeholder: 'e.g. 100' },
              ].map(f => (
                <div key={f.key}>
                  <label className={`block text-sm font-medium mb-1.5 ${darkMode ? 'text-gray-300' : 'text-gray-700'}`}>{f.label}</label>
                  <input type={f.key === 'marks' || f.key === 'total' ? 'number' : 'text'} value={marksForm[f.key]}
                    onChange={(e) => setMarksForm({ ...marksForm, [f.key]: e.target.value })} placeholder={f.placeholder}
                    className={`w-full px-3 py-2.5 rounded-xl text-sm border ${darkMode ? 'bg-white/5 border-white/10 text-white' : 'bg-gray-50 border-gray-200 text-gray-900'}`} />
                </div>
              ))}
            </div>
            <div className="flex justify-end gap-3 mt-6">
              <button onClick={() => setShowAddMarks(false)} className={`px-4 py-2.5 rounded-xl text-sm ${darkMode ? 'bg-white/5 text-gray-300' : 'bg-gray-100 text-gray-700'}`}>Cancel</button>
              <button onClick={handleAddMarks} className="px-6 py-2.5 rounded-xl text-sm font-medium gradient-primary text-white">Save Marks</button>
            </div>
          </motion.div>
        </motion.div>
      )}
    </div>
  );
}
