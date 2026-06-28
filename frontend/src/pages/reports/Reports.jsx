import { useState, useEffect } from 'react';
import { motion } from 'framer-motion';
import { FileBarChart, Download, FileText, Table, Users, AlertTriangle, Loader2 } from 'lucide-react';
import { useTheme } from '../../contexts/ThemeContext';
import api from '../../api/axios';
import toast from 'react-hot-toast';

export default function Reports() {
  const { darkMode } = useTheme();
  const [students, setStudents] = useState([]);
  const [loading, setLoading] = useState(true);
  const [generating, setGenerating] = useState(null);

  useEffect(() => {
    fetchStudents();
  }, []);

  const fetchStudents = async () => {
    try {
      setLoading(true);
      const res = await api.get('/students?all=true');
      setStudents(res.data?.data || res.data || []);
    } catch (err) {
      console.error(err);
      toast.error('Failed to load students');
    } finally {
      setLoading(false);
    }
  };

  // Helper to generate and download a CSV file
  const downloadCSV = (filename, headers, rows) => {
    const csvContent = [
      headers.join(','),
      ...rows.map(row => row.map(cell => `"${String(cell ?? '').replace(/"/g, '""')}"`).join(','))
    ].join('\n');

    const blob = new Blob([csvContent], { type: 'text/csv;charset=utf-8;' });
    const url = URL.createObjectURL(blob);
    const link = document.createElement('a');
    link.href = url;
    link.download = filename;
    document.body.appendChild(link);
    link.click();
    document.body.removeChild(link);
    URL.revokeObjectURL(url);
  };

  // All Students Report
  const generateStudentReport = () => {
    setGenerating('student');
    setTimeout(() => {
      const headers = ['Name', 'Roll Number', 'Class', 'Age', 'Gender', 'Attendance %', 'Academic Performance %', 'Risk Level', 'Parent Name', 'Parent Contact'];
      const rows = students.map(s => [
        s.name, s.roll_number, s.class_name, s.age, s.gender,
        s.attendance_percentage ?? 0, s.academic_performance ?? 0,
        s.risk_level || 'N/A', s.parent_name, s.parent_contact
      ]);
      downloadCSV(`student_report_${new Date().toISOString().split('T')[0]}.csv`, headers, rows);
      setGenerating(null);
      toast.success('Student report downloaded successfully!');
    }, 800);
  };

  // Attendance Report
  const generateAttendanceReport = () => {
    setGenerating('attendance');
    setTimeout(() => {
      const headers = ['Name', 'Roll Number', 'Class', 'Attendance %', 'Status'];
      const rows = students.map(s => [
        s.name, s.roll_number, s.class_name,
        s.attendance_percentage ?? 0,
        (s.attendance_percentage ?? 0) >= 85 ? 'Regular' : (s.attendance_percentage ?? 0) >= 75 ? 'Irregular' : 'Critical'
      ]);
      downloadCSV(`attendance_report_${new Date().toISOString().split('T')[0]}.csv`, headers, rows);
      setGenerating(null);
      toast.success('Attendance report downloaded successfully!');
    }, 800);
  };

  // Risk Analysis Report
  const generateRiskReport = () => {
    setGenerating('risk');
    setTimeout(() => {
      const headers = ['Name', 'Roll Number', 'Class', 'Attendance %', 'Academic %', 'Risk Level', 'Parent Name', 'Parent Contact'];
      const rows = students
        .sort((a, b) => {
          const order = { high: 0, medium: 1, low: 2 };
          return (order[a.risk_level] ?? 2) - (order[b.risk_level] ?? 2);
        })
        .map(s => [
          s.name, s.roll_number, s.class_name,
          s.attendance_percentage ?? 0, s.academic_performance ?? 0,
          s.risk_level || 'N/A', s.parent_name, s.parent_contact
        ]);
      downloadCSV(`risk_analysis_report_${new Date().toISOString().split('T')[0]}.csv`, headers, rows);
      setGenerating(null);
      toast.success('Risk analysis report downloaded successfully!');
    }, 800);
  };

  // Class-wise Report
  const generateClassReport = () => {
    setGenerating('class');
    setTimeout(() => {
      const classes = [...new Set(students.map(s => s.class_name))].sort();
      const headers = ['Class', 'Total Students', 'Avg Attendance %', 'Avg Academic %', 'High Risk', 'Medium Risk', 'Low Risk'];
      const rows = classes.map(cls => {
        const classStudents = students.filter(s => s.class_name === cls);
        const avgAtt = classStudents.length > 0
          ? (classStudents.reduce((sum, s) => sum + (s.attendance_percentage || 0), 0) / classStudents.length).toFixed(1)
          : 0;
        const avgAcad = classStudents.length > 0
          ? (classStudents.reduce((sum, s) => sum + (s.academic_performance || 0), 0) / classStudents.length).toFixed(1)
          : 0;
        return [
          cls, classStudents.length, avgAtt, avgAcad,
          classStudents.filter(s => s.risk_level === 'high').length,
          classStudents.filter(s => s.risk_level === 'medium').length,
          classStudents.filter(s => s.risk_level === 'low').length
        ];
      });
      downloadCSV(`class_report_${new Date().toISOString().split('T')[0]}.csv`, headers, rows);
      setGenerating(null);
      toast.success('Class report downloaded successfully!');
    }, 800);
  };

  const reportTypes = [
    { id: 'student', title: 'Student Report', desc: 'Complete report with name, attendance, academic performance, and risk level for every student', icon: FileText, gradient: 'from-blue-500 to-cyan-500', action: generateStudentReport },
    { id: 'class', title: 'Class Analytics', desc: 'Class-wise summary with average attendance, performance, and risk distribution', icon: Table, gradient: 'from-purple-500 to-pink-500', action: generateClassReport },
    { id: 'attendance', title: 'Attendance Report', desc: 'Student-wise attendance summary with regularity status', icon: FileBarChart, gradient: 'from-green-500 to-emerald-500', action: generateAttendanceReport },
    { id: 'risk', title: 'Risk Analysis', desc: 'Sorted dropout risk assessment with student details and parent contacts', icon: AlertTriangle, gradient: 'from-red-500 to-orange-500', action: generateRiskReport },
  ];

  // Stats
  const totalStudents = students.length;
  const highRisk = students.filter(s => s.risk_level === 'high').length;
  const avgAttendance = totalStudents > 0
    ? (students.reduce((sum, s) => sum + (s.attendance_percentage || 0), 0) / totalStudents).toFixed(1)
    : 0;
  const avgPerformance = totalStudents > 0
    ? (students.reduce((sum, s) => sum + (s.academic_performance || 0), 0) / totalStudents).toFixed(1)
    : 0;

  return (
    <div className="space-y-6">
      <div>
        <h1 className={`text-2xl font-bold ${darkMode ? 'text-white' : 'text-gray-900'}`}>Reports</h1>
        <p className={`text-sm mt-1 ${darkMode ? 'text-gray-400' : 'text-gray-500'}`}>Generate and download student reports with real data</p>
      </div>

      {/* Quick Stats */}
      <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
        {[
          { label: 'Total Students', value: totalStudents, color: 'from-blue-500 to-cyan-500' },
          { label: 'High Risk', value: highRisk, color: 'from-red-500 to-orange-500' },
          { label: 'Avg Attendance', value: `${avgAttendance}%`, color: 'from-green-500 to-emerald-500' },
          { label: 'Avg Performance', value: `${avgPerformance}%`, color: 'from-purple-500 to-pink-500' },
        ].map(s => (
          <div key={s.label} className={`rounded-2xl p-5 ${darkMode ? 'bg-white/[0.03] border border-white/[0.06]' : 'bg-white border border-gray-100'}`}>
            <p className={`text-sm ${darkMode ? 'text-gray-400' : 'text-gray-500'}`}>{s.label}</p>
            <p className={`text-2xl font-bold mt-1 ${darkMode ? 'text-white' : 'text-gray-900'}`}>{loading ? '...' : s.value}</p>
          </div>
        ))}
      </div>

      {/* Report Types */}
      <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
        {reportTypes.map((r) => (
          <motion.div key={r.id} whileHover={{ y: -4 }}
            className={`rounded-2xl p-6 transition-all ${darkMode ? 'bg-white/[0.03] border border-white/[0.06]' : 'bg-white border border-gray-100'}`}>
            <div className="flex items-start gap-4">
              <div className={`w-12 h-12 rounded-xl bg-gradient-to-br ${r.gradient} flex items-center justify-center flex-shrink-0`}>
                <r.icon className="w-6 h-6 text-white" />
              </div>
              <div className="flex-1">
                <h3 className={`font-semibold ${darkMode ? 'text-white' : 'text-gray-900'}`}>{r.title}</h3>
                <p className={`text-sm mt-1 ${darkMode ? 'text-gray-400' : 'text-gray-500'}`}>{r.desc}</p>
                <div className="flex gap-2 mt-4">
                  <button onClick={r.action}
                    disabled={generating === r.id || loading}
                    className="flex items-center gap-1.5 px-4 py-2 rounded-xl text-xs font-medium gradient-primary text-white hover:shadow-lg transition-all disabled:opacity-50">
                    {generating === r.id ? (
                      <><Loader2 className="w-3.5 h-3.5 animate-spin" /> Generating...</>
                    ) : (
                      <><Download className="w-3.5 h-3.5" /> Download CSV</>
                    )}
                  </button>
                </div>
              </div>
            </div>
          </motion.div>
        ))}
      </div>

      {/* Student Data Preview */}
      <div className={`rounded-2xl overflow-hidden ${darkMode ? 'bg-white/[0.03] border border-white/[0.06]' : 'bg-white border border-gray-100'}`}>
        <div className="p-5 flex items-center justify-between">
          <div>
            <h3 className={`text-lg font-semibold ${darkMode ? 'text-white' : 'text-gray-900'}`}>Student Data Preview</h3>
            <p className={`text-xs mt-0.5 ${darkMode ? 'text-gray-500' : 'text-gray-400'}`}>Showing data that will be included in reports</p>
          </div>
          <button onClick={generateStudentReport} disabled={loading || generating === 'student'}
            className="flex items-center gap-1.5 px-3 py-2 rounded-xl text-xs font-medium gradient-primary text-white hover:shadow-lg transition-all disabled:opacity-50">
            <Download className="w-3.5 h-3.5" /> Download All
          </button>
        </div>
        <div className="overflow-x-auto">
          <table className="w-full">
            <thead>
              <tr className={`${darkMode ? 'bg-white/[0.03]' : 'bg-gray-50'}`}>
                {['Name', 'Roll No', 'Class', 'Attendance', 'Academic', 'Risk Level'].map(h => (
                  <th key={h} className={`px-5 py-3 text-left text-xs font-semibold uppercase tracking-wider ${darkMode ? 'text-gray-400' : 'text-gray-500'}`}>{h}</th>
                ))}
              </tr>
            </thead>
            <tbody className={`divide-y ${darkMode ? 'divide-white/[0.04]' : 'divide-gray-100'}`}>
              {loading ? (
                <tr><td colSpan="6" className="px-5 py-8 text-center"><Loader2 className="w-6 h-6 animate-spin mx-auto text-gray-400" /></td></tr>
              ) : students.length === 0 ? (
                <tr><td colSpan="6" className={`px-5 py-8 text-center text-sm ${darkMode ? 'text-gray-500' : 'text-gray-400'}`}>No students found</td></tr>
              ) : students.map(s => (
                <tr key={s._id || s.id} className={`${darkMode ? 'hover:bg-white/[0.03]' : 'hover:bg-gray-50'} transition-colors`}>
                  <td className={`px-5 py-3 text-sm font-medium ${darkMode ? 'text-white' : 'text-gray-900'}`}>{s.name}</td>
                  <td className={`px-5 py-3 text-sm ${darkMode ? 'text-gray-400' : 'text-gray-500'}`}>{s.roll_number}</td>
                  <td className={`px-5 py-3 text-sm ${darkMode ? 'text-gray-400' : 'text-gray-500'}`}>{s.class_name}</td>
                  <td className="px-5 py-3">
                    <div className="flex items-center gap-2">
                      <div className="w-12 h-1.5 rounded-full bg-gray-700 overflow-hidden">
                        <div className={`h-full rounded-full ${(s.attendance_percentage ?? 0) >= 85 ? 'bg-green-500' : (s.attendance_percentage ?? 0) >= 75 ? 'bg-yellow-500' : 'bg-red-500'}`}
                          style={{ width: `${s.attendance_percentage || 0}%` }} />
                      </div>
                      <span className={`text-sm ${darkMode ? 'text-gray-300' : 'text-gray-700'}`}>{s.attendance_percentage || 0}%</span>
                    </div>
                  </td>
                  <td className={`px-5 py-3 text-sm ${darkMode ? 'text-gray-300' : 'text-gray-700'}`}>{s.academic_performance || 0}%</td>
                  <td className="px-5 py-3">
                    <span className={`px-2.5 py-0.5 rounded-full text-xs font-medium border ${
                      s.risk_level === 'high' ? 'bg-red-500/20 text-red-400 border-red-500/30' :
                      s.risk_level === 'medium' ? 'bg-yellow-500/20 text-yellow-400 border-yellow-500/30' :
                      'bg-green-500/20 text-green-400 border-green-500/30'
                    }`}>{s.risk_level || 'N/A'}</span>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </div>
    </div>
  );
}
