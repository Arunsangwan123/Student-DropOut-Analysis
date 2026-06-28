import { useState, useEffect } from 'react';
import { motion } from 'framer-motion';
import { AlertTriangle, Shield, Brain, Users, Activity, ChevronRight, Loader2 } from 'lucide-react';
import { useTheme } from '../../contexts/ThemeContext';
import api from '../../api/axios';
import { BarChart, Bar, XAxis, YAxis, CartesianGrid, Tooltip, ResponsiveContainer, PieChart, Pie, Cell } from 'recharts';

export default function Predictions() {
  const { darkMode } = useTheme();
  const [students, setStudents] = useState([]);
  const [loading, setLoading] = useState(true);
  const [selectedStudent, setSelectedStudent] = useState(null);
  const [filterLevel, setFilterLevel] = useState('');

  useEffect(() => {
    fetchStudents();
  }, []);

  const fetchStudents = async () => {
    try {
      setLoading(true);
      const res = await api.get('/students?per_page=100');
      setStudents(res.data?.data || res.data || []);
    } catch (err) {
      console.error(err);
    } finally {
      setLoading(false);
    }
  };

  // Compute risk score (0-100) from attendance & academic performance
  const computeRiskScore = (s) => {
    const att = parseFloat(s.attendance_percentage) || 0;
    const perf = parseFloat(s.academic_performance) || 0;
    const score = Math.round((100 - att) * 1.5 + (100 - perf) * 0.8);
    return Math.max(0, Math.min(100, score));
  };

  // Generate contributing factors dynamically
  const getFactors = (s) => {
    const factors = [];
    const att = parseFloat(s.attendance_percentage) || 0;
    const perf = parseFloat(s.academic_performance) || 0;
    const income = parseFloat(s.family_income) || 0;
    if (att < 75) factors.push(`Low Attendance (${att}%)`);
    else if (att < 85) factors.push(`Below Average Attendance (${att}%)`);
    if (perf < 60) factors.push(`Poor Academic Performance (${perf}%)`);
    else if (perf < 75) factors.push(`Average Performance (${perf}%)`);
    if (income < 25000) factors.push('Low Family Income');
    if (s.health_status === 'poor') factors.push('Poor Health');
    if (s.internet_access === 'no') factors.push('No Internet Access');
    if (factors.length === 0) factors.push('Good Attendance', 'Strong Academics');
    return factors;
  };

  // Generate suggested interventions
  const getInterventions = (s) => {
    const interventions = [];
    const att = parseFloat(s.attendance_percentage) || 0;
    const perf = parseFloat(s.academic_performance) || 0;
    const income = parseFloat(s.family_income) || 0;
    if (att < 75) interventions.push('Immediate attendance counseling needed');
    if (perf < 60) interventions.push('Remedial academic support recommended');
    if (income < 25000) interventions.push('Financial assistance program');
    if (s.health_status === 'poor') interventions.push('Health checkup recommended');
    if (s.internet_access === 'no') interventions.push('Digital access support');
    if (att < 85 && att >= 75) interventions.push('Attendance monitoring');
    if (perf < 75 && perf >= 60) interventions.push('Mentorship program');
    if (interventions.length === 0) interventions.push('Continue monitoring');
    return interventions;
  };

  const riskStudents = students.map(s => ({
    ...s,
    risk: computeRiskScore(s),
    level: s.risk_level || 'low',
    factors: getFactors(s),
    interventions: getInterventions(s),
  }));

  const filtered = filterLevel ? riskStudents.filter(s => s.level === filterLevel) : riskStudents;

  const lowCount = riskStudents.filter(s => s.level === 'low').length;
  const medCount = riskStudents.filter(s => s.level === 'medium').length;
  const highCount = riskStudents.filter(s => s.level === 'high').length;
  const total = riskStudents.length;

  const riskPie = [
    { name: 'Low Risk', value: lowCount, color: '#10b981' },
    { name: 'Medium Risk', value: medCount, color: '#f59e0b' },
    { name: 'High Risk', value: highCount, color: '#ef4444' },
  ].filter(r => r.value > 0);

  const factorAnalysis = [
    { factor: 'Attendance', impact: 35 },
    { factor: 'Academics', impact: 25 },
    { factor: 'Family Income', impact: 15 },
    { factor: 'Health', impact: 10 },
    { factor: 'Distance', impact: 8 },
    { factor: 'Internet', impact: 7 },
  ];

  const tooltipStyle = {
    backgroundColor: darkMode ? '#1a1a36' : '#fff',
    border: `1px solid ${darkMode ? 'rgba(255,255,255,0.1)' : '#e5e7eb'}`,
    borderRadius: '12px', color: darkMode ? '#fff' : '#111', fontSize: '12px',
  };

  const riskColor = (level) => {
    return level === 'high' ? 'text-red-400' : level === 'medium' ? 'text-yellow-400' : 'text-green-400';
  };
  const riskBg = (level) => {
    return level === 'high' ? 'bg-red-500' : level === 'medium' ? 'bg-yellow-500' : 'bg-green-500';
  };

  if (loading) {
    return (
      <div className="flex justify-center items-center py-24">
        <Loader2 className="w-8 h-8 animate-spin text-gray-400" />
      </div>
    );
  }

  return (
    <div className="space-y-6">
      <div>
        <h1 className={`text-2xl font-bold ${darkMode ? 'text-white' : 'text-gray-900'}`}>Dropout Prediction</h1>
        <p className={`text-sm mt-1 ${darkMode ? 'text-gray-400' : 'text-gray-500'}`}>AI-powered risk analysis and intervention recommendations</p>
      </div>

      {/* Stats */}
      <div className="grid grid-cols-1 md:grid-cols-4 gap-4">
        {[
          { icon: Users, label: 'Total Analyzed', value: total, gradient: 'from-blue-500 to-cyan-500' },
          { icon: Shield, label: 'Low Risk', value: lowCount, gradient: 'from-green-500 to-emerald-500' },
          { icon: AlertTriangle, label: 'Medium Risk', value: medCount, gradient: 'from-yellow-500 to-orange-500' },
          { icon: Brain, label: 'High Risk', value: highCount, gradient: 'from-red-500 to-pink-500' },
        ].map(s => (
          <motion.div key={s.label} whileHover={{ y: -4 }}
            className={`rounded-2xl p-5 ${darkMode ? 'bg-white/[0.03] border border-white/[0.06]' : 'bg-white border border-gray-100'}`}>
            <div className={`w-10 h-10 rounded-xl bg-gradient-to-br ${s.gradient} flex items-center justify-center mb-3`}>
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
          <h3 className={`text-lg font-semibold mb-4 ${darkMode ? 'text-white' : 'text-gray-900'}`}>Contributing Factors</h3>
          <ResponsiveContainer width="100%" height={280}>
            <BarChart data={factorAnalysis} layout="vertical">
              <CartesianGrid strokeDasharray="3 3" stroke={darkMode ? 'rgba(255,255,255,0.05)' : '#f0f0f0'} />
              <XAxis type="number" stroke={darkMode ? '#555' : '#999'} fontSize={12} />
              <YAxis dataKey="factor" type="category" stroke={darkMode ? '#555' : '#999'} fontSize={12} width={80} />
              <Tooltip contentStyle={tooltipStyle} />
              <Bar dataKey="impact" fill="#3b82f6" radius={[0, 6, 6, 0]} name="Impact %" />
            </BarChart>
          </ResponsiveContainer>
        </div>

        <div className={`rounded-2xl p-6 ${darkMode ? 'bg-white/[0.03] border border-white/[0.06]' : 'bg-white border border-gray-100'}`}>
          <h3 className={`text-lg font-semibold mb-4 ${darkMode ? 'text-white' : 'text-gray-900'}`}>Risk Distribution</h3>
          <ResponsiveContainer width="100%" height={280}>
            <PieChart>
              <Pie data={riskPie} cx="50%" cy="50%" innerRadius={65} outerRadius={100} paddingAngle={5} dataKey="value">
                {riskPie.map((entry, i) => <Cell key={i} fill={entry.color} />)}
              </Pie>
              <Tooltip contentStyle={tooltipStyle} />
            </PieChart>
          </ResponsiveContainer>
          <div className="flex justify-center gap-6 mt-2">
            {riskPie.map(r => (
              <div key={r.name} className="flex items-center gap-2">
                <div className="w-3 h-3 rounded-full" style={{ background: r.color }} />
                <span className={`text-xs ${darkMode ? 'text-gray-400' : 'text-gray-500'}`}>{r.name} ({r.value})</span>
              </div>
            ))}
          </div>
        </div>
      </div>

      {/* Risk Heatmap */}
      <div className={`rounded-2xl p-6 ${darkMode ? 'bg-white/[0.03] border border-white/[0.06]' : 'bg-white border border-gray-100'}`}>
        <div className="flex items-center justify-between mb-4">
          <h3 className={`text-lg font-semibold ${darkMode ? 'text-white' : 'text-gray-900'}`}>Student Risk Heatmap</h3>
          <div className="flex gap-2">
            {['', 'high', 'medium', 'low'].map(f => (
              <button key={f} onClick={() => setFilterLevel(f)}
                className={`px-3 py-1.5 rounded-lg text-xs font-medium transition-all ${filterLevel === f ? 'gradient-primary text-white' : darkMode ? 'bg-white/5 text-gray-400' : 'bg-gray-100 text-gray-600'}`}>
                {f ? f.charAt(0).toUpperCase() + f.slice(1) : 'All'}
              </button>
            ))}
          </div>
        </div>

        {filtered.length === 0 ? (
          <div className={`text-center py-8 ${darkMode ? 'text-gray-500' : 'text-gray-400'}`}>
            <p>No students found in this category.</p>
          </div>
        ) : (
          <div className="grid grid-cols-2 md:grid-cols-3 lg:grid-cols-4 gap-3">
            {filtered.map(s => (
              <motion.div key={s._id || s.id} whileHover={{ scale: 1.02 }} onClick={() => setSelectedStudent(s)}
                className={`p-4 rounded-xl cursor-pointer transition-all border
                  ${s.level === 'high' ? (darkMode ? 'bg-red-500/10 border-red-500/20 hover:border-red-500/40' : 'bg-red-50 border-red-200') :
                    s.level === 'medium' ? (darkMode ? 'bg-yellow-500/10 border-yellow-500/20 hover:border-yellow-500/40' : 'bg-yellow-50 border-yellow-200') :
                      (darkMode ? 'bg-green-500/10 border-green-500/20 hover:border-green-500/40' : 'bg-green-50 border-green-200')}`}>
                <div className="flex items-center justify-between mb-2">
                  <p className={`text-sm font-medium ${darkMode ? 'text-white' : 'text-gray-900'}`}>{s.name}</p>
                  <ChevronRight className={`w-4 h-4 ${darkMode ? 'text-gray-500' : 'text-gray-400'}`} />
                </div>
                <p className={`text-xs mb-2 ${darkMode ? 'text-gray-500' : 'text-gray-400'}`}>{s.class_name}</p>
                <div className="flex items-center gap-2">
                  <div className={`flex-1 h-2 rounded-full ${darkMode ? 'bg-white/10' : 'bg-gray-200'} overflow-hidden`}>
                    <div className={`h-full rounded-full ${riskBg(s.level)}`} style={{ width: `${s.risk}%` }} />
                  </div>
                  <span className={`text-sm font-bold ${riskColor(s.level)}`}>{s.risk}%</span>
                </div>
              </motion.div>
            ))}
          </div>
        )}
      </div>

      {/* Student Detail Modal */}
      {selectedStudent && (
        <motion.div initial={{ opacity: 0 }} animate={{ opacity: 1 }}
          className="fixed inset-0 bg-black/60 backdrop-blur-sm z-50 flex items-center justify-center p-4" onClick={() => setSelectedStudent(null)}>
          <motion.div initial={{ scale: 0.95 }} animate={{ scale: 1 }} onClick={e => e.stopPropagation()}
            className={`w-full max-w-lg rounded-2xl ${darkMode ? 'bg-dark-800 border border-white/10' : 'bg-white'} p-6`}>
            <div className="flex items-center gap-4 mb-6">
              <div className={`w-14 h-14 rounded-2xl flex items-center justify-center text-xl font-bold text-white ${riskBg(selectedStudent.level)}`}>
                {selectedStudent.name.charAt(0)}
              </div>
              <div>
                <h2 className={`text-xl font-bold ${darkMode ? 'text-white' : 'text-gray-900'}`}>{selectedStudent.name}</h2>
                <p className={`text-sm ${darkMode ? 'text-gray-400' : 'text-gray-500'}`}>{selectedStudent.class_name} • {selectedStudent.roll_number}</p>
              </div>
            </div>

            {/* Risk Score */}
            <div className="mb-6">
              <div className="flex items-center justify-between mb-2">
                <span className={`text-sm font-medium ${darkMode ? 'text-gray-300' : 'text-gray-700'}`}>Risk Score</span>
                <span className={`text-lg font-bold ${riskColor(selectedStudent.level)}`}>{selectedStudent.risk}%</span>
              </div>
              <div className={`h-3 rounded-full ${darkMode ? 'bg-white/10' : 'bg-gray-200'} overflow-hidden`}>
                <motion.div initial={{ width: 0 }} animate={{ width: `${selectedStudent.risk}%` }} transition={{ duration: 1, ease: 'easeOut' }}
                  className={`h-full rounded-full ${riskBg(selectedStudent.level)}`} />
              </div>
            </div>

            {/* Contributing Factors */}
            <div className="mb-6">
              <h3 className={`text-sm font-semibold mb-3 ${darkMode ? 'text-gray-300' : 'text-gray-700'}`}>Contributing Factors</h3>
              <div className="space-y-2">
                {selectedStudent.factors.map((f, i) => (
                  <div key={i} className={`flex items-center gap-2 p-2 rounded-lg ${darkMode ? 'bg-white/5' : 'bg-gray-50'}`}>
                    <AlertTriangle className="w-4 h-4 text-red-400 flex-shrink-0" />
                    <span className={`text-sm ${darkMode ? 'text-gray-300' : 'text-gray-700'}`}>{f}</span>
                  </div>
                ))}
              </div>
            </div>

            {/* Suggested Interventions */}
            <div>
              <h3 className={`text-sm font-semibold mb-3 ${darkMode ? 'text-gray-300' : 'text-gray-700'}`}>Suggested Interventions</h3>
              <div className="space-y-2">
                {selectedStudent.interventions.map((int, i) => (
                  <div key={i} className={`flex items-center gap-2 p-2 rounded-lg ${darkMode ? 'bg-primary-500/10 border border-primary-500/20' : 'bg-blue-50 border border-blue-100'}`}>
                    <Activity className="w-4 h-4 text-primary-400 flex-shrink-0" />
                    <span className={`text-sm ${darkMode ? 'text-primary-300' : 'text-blue-700'}`}>{int}</span>
                  </div>
                ))}
              </div>
            </div>

            <button onClick={() => setSelectedStudent(null)}
              className="w-full mt-6 py-2.5 rounded-xl text-sm font-medium gradient-primary text-white">Close</button>
          </motion.div>
        </motion.div>
      )}
    </div>
  );
}
