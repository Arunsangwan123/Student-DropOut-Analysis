import { useState, useEffect } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import {
  Plus, Search, Filter, Edit2, Trash2, Eye, X, ChevronLeft, ChevronRight,
  Upload, Loader2, AlertTriangle, CheckCircle, HeartHandshake, MessageSquare
} from 'lucide-react';
import { useTheme } from '../../contexts/ThemeContext';
import { useAuth } from '../../contexts/AuthContext';
import api from '../../api/axios';
import toast from 'react-hot-toast';

const initialForm = {
  name: '', roll_number: '', age: '', gender: 'male', class_name: '', address: '',
  parent_name: '', parent_contact: '', family_income: '', attendance_percentage: '',
  academic_performance: '', internet_access: 'yes', health_status: 'good',
  extracurricular: ''
};

export default function Students() {
  const { darkMode } = useTheme();
  const { user } = useAuth();
  const [students, setStudents] = useState([]);
  const [search, setSearch] = useState('');
  const [filterClass, setFilterClass] = useState('');
  const [filterGender, setFilterGender] = useState('');
  const [filterRisk, setFilterRisk] = useState('');
  const [showModal, setShowModal] = useState(false);
  const [showProfile, setShowProfile] = useState(null);
  const [editingId, setEditingId] = useState(null);
  const [form, setForm] = useState(initialForm);
  const [page, setPage] = useState(1);
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const perPage = 6;

  useEffect(() => {
    fetchStudents();
  }, []);

  const fetchStudents = async () => {
    try {
      setLoading(true);
      const res = await api.get('/students?all=true');
      setStudents(res.data.data || res.data);
    } catch (err) {
      console.error(err);
      toast.error('Failed to load students');
    } finally {
      setLoading(false);
    }
  };

  const filtered = students.filter(s => {
    if (search && !s.name.toLowerCase().includes(search.toLowerCase()) && !s.roll_number.toLowerCase().includes(search.toLowerCase())) return false;
    if (filterClass && s.class_name !== filterClass) return false;
    if (filterGender && s.gender !== filterGender) return false;
    if (filterRisk && s.risk_level !== filterRisk) return false;
    return true;
  });

  const totalPages = Math.ceil(filtered.length / perPage);
  const paginated = filtered.slice((page - 1) * perPage, page * perPage);

  const openAdd = () => { setForm(initialForm); setEditingId(null); setShowModal(true); };
  const openEdit = (s) => { setForm({ ...s, profile_image: null }); setEditingId(s._id || s.id); setShowModal(true); };

  const handleSave = async () => {
    if (!form.name || !form.roll_number) { toast.error('Name and Roll Number are required'); return; }
    setSaving(true);
    try {
      if (editingId) {
        const res = await api.put(`/students/${editingId}`, form);
        setStudents(students.map(s => (s._id || s.id) === editingId ? res.data : s));
        toast.success('Student updated successfully');
      } else {
        const res = await api.post('/students', form);
        setStudents([res.data, ...students]);
        toast.success('Student added successfully');
      }
      setShowModal(false);
    } catch (err) {
      const msg = err.response?.data?.errors
        ? Object.values(err.response.data.errors).flat().join(', ')
        : err.response?.data?.message || 'Failed to save student';
      toast.error(msg);
    } finally {
      setSaving(false);
    }
  };

  const handleDelete = async (id) => {
    if (!confirm('Are you sure you want to delete this student?')) return;
    try {
      await api.delete(`/students/${id}`);
      setStudents(students.filter(s => (s._id || s.id) !== id));
      toast.success('Student deleted');
    } catch (err) {
      toast.error('Failed to delete student');
    }
  };

  const riskBadge = (risk) => {
    const styles = {
      low: 'bg-green-500/20 text-green-400 border-green-500/30',
      medium: 'bg-yellow-500/20 text-yellow-400 border-yellow-500/30',
      high: 'bg-red-500/20 text-red-400 border-red-500/30',
    };
    return `px-2.5 py-0.5 rounded-full text-xs font-medium border ${styles[risk] || styles.low}`;
  };

  const classes = [...new Set(students.map(s => s.class_name))];

  const getStudentId = (s) => s._id || s.id;

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="flex flex-col md:flex-row md:items-center md:justify-between gap-4">
        <div>
          <h1 className={`text-2xl font-bold ${darkMode ? 'text-white' : 'text-gray-900'}`}>Student Management</h1>
          <p className={`text-sm mt-1 ${darkMode ? 'text-gray-400' : 'text-gray-500'}`}>{filtered.length} students found</p>
        </div>
        {user?.role !== 'counselor' && (
          <button onClick={openAdd}
            className="flex items-center gap-2 px-4 py-2.5 rounded-xl gradient-primary text-white font-medium text-sm hover:shadow-lg hover:shadow-primary-500/25 transition-all">
            <Plus className="w-4 h-4" /> Add Student
          </button>
        )}
      </div>

      {/* Filters */}
      <div className={`flex flex-wrap gap-3 p-4 rounded-2xl ${darkMode ? 'bg-white/[0.03] border border-white/[0.06]' : 'bg-white border border-gray-100'}`}>
        <div className={`flex items-center gap-2 px-3 py-2 rounded-xl flex-1 min-w-[200px] ${darkMode ? 'bg-white/5 border border-white/10' : 'bg-gray-50 border border-gray-200'}`}>
          <Search className="w-4 h-4 text-gray-400" />
          <input value={search} onChange={(e) => { setSearch(e.target.value); setPage(1); }}
            placeholder="Search by name or roll number..."
            className={`bg-transparent w-full text-sm outline-none ${darkMode ? 'text-white placeholder-gray-500' : 'text-gray-900 placeholder-gray-400'}`} />
        </div>
        <select value={filterClass} onChange={(e) => { setFilterClass(e.target.value); setPage(1); }}
          className={`px-3 py-2 rounded-xl text-sm border ${darkMode ? 'bg-dark-800 border-white/10 text-white' : 'bg-white border-gray-200 text-gray-700'}`}>
          <option value="" className={darkMode ? 'bg-dark-800 text-white' : 'bg-white text-gray-700'}>All Classes</option>
          {classes.map(c => <option key={c} value={c} className={darkMode ? 'bg-dark-800 text-white' : 'bg-white text-gray-700'}>{c}</option>)}
        </select>
        <select value={filterGender} onChange={(e) => { setFilterGender(e.target.value); setPage(1); }}
          className={`px-3 py-2 rounded-xl text-sm border ${darkMode ? 'bg-dark-800 border-white/10 text-white' : 'bg-white border-gray-200 text-gray-700'}`}>
          <option value="" className={darkMode ? 'bg-dark-800 text-white' : 'bg-white text-gray-700'}>All Genders</option>
          <option value="male" className={darkMode ? 'bg-dark-800 text-white' : 'bg-white text-gray-700'}>Male</option>
          <option value="female" className={darkMode ? 'bg-dark-800 text-white' : 'bg-white text-gray-700'}>Female</option>
        </select>
        <select value={filterRisk} onChange={(e) => { setFilterRisk(e.target.value); setPage(1); }}
          className={`px-3 py-2 rounded-xl text-sm border ${darkMode ? 'bg-dark-800 border-white/10 text-white' : 'bg-white border-gray-200 text-gray-700'}`}>
          <option value="" className={darkMode ? 'bg-dark-800 text-white' : 'bg-white text-gray-700'}>All Risk Levels</option>
          <option value="low" className={darkMode ? 'bg-dark-800 text-white' : 'bg-white text-gray-700'}>Low</option>
          <option value="medium" className={darkMode ? 'bg-dark-800 text-white' : 'bg-white text-gray-700'}>Medium</option>
          <option value="high" className={darkMode ? 'bg-dark-800 text-white' : 'bg-white text-gray-700'}>High</option>
        </select>
      </div>

      {/* Table */}
      <div className={`rounded-2xl overflow-hidden ${darkMode ? 'bg-white/[0.03] border border-white/[0.06]' : 'bg-white border border-gray-100 shadow-sm'}`}>
        <div className="overflow-x-auto">
          <table className="w-full">
            <thead>
              <tr className={`${darkMode ? 'bg-white/[0.03]' : 'bg-gray-50'}`}>
                {['Student', 'Class', 'Attendance', 'Performance', 'Risk Level', 'Actions'].map(h => (
                  <th key={h} className={`px-5 py-3.5 text-left text-xs font-semibold uppercase tracking-wider ${darkMode ? 'text-gray-400' : 'text-gray-500'}`}>{h}</th>
                ))}
              </tr>
            </thead>
            <tbody className={`divide-y ${darkMode ? 'divide-white/[0.04]' : 'divide-gray-100'}`}>
              {loading ? (
                <tr><td colSpan="6" className="px-5 py-8 text-center text-gray-500"><Loader2 className="w-6 h-6 animate-spin mx-auto" /></td></tr>
              ) : paginated.length === 0 ? (
                <tr><td colSpan="6" className="px-5 py-8 text-center text-gray-500">No students found.</td></tr>
              ) : paginated.map((s) => (
                <motion.tr key={getStudentId(s)} initial={{ opacity: 0 }} animate={{ opacity: 1 }}
                  className={`transition-colors ${darkMode ? 'hover:bg-white/[0.03]' : 'hover:bg-gray-50'}`}>
                  <td className="px-5 py-4">
                    <div className="flex items-center gap-3">
                      <div className={`w-9 h-9 rounded-lg flex items-center justify-center text-sm font-bold text-white ${s.gender === 'male' ? 'bg-blue-500' : 'bg-purple-500'}`}>
                        {s.name.charAt(0)}
                      </div>
                      <div>
                        <p className={`text-sm font-medium ${darkMode ? 'text-white' : 'text-gray-900'}`}>{s.name}</p>
                        <p className={`text-xs ${darkMode ? 'text-gray-500' : 'text-gray-400'}`}>{s.roll_number}</p>
                      </div>
                    </div>
                  </td>
                  <td className={`px-5 py-4 text-sm ${darkMode ? 'text-gray-300' : 'text-gray-700'}`}>{s.class_name}</td>
                  <td className="px-5 py-4">
                    <div className="flex items-center gap-2">
                      <div className="w-16 h-1.5 rounded-full bg-gray-700 overflow-hidden">
                        <div className={`h-full rounded-full ${s.attendance_percentage >= 85 ? 'bg-green-500' : s.attendance_percentage >= 75 ? 'bg-yellow-500' : 'bg-red-500'}`}
                          style={{ width: `${s.attendance_percentage || 0}%` }} />
                      </div>
                      <span className={`text-sm ${darkMode ? 'text-gray-300' : 'text-gray-700'}`}>{s.attendance_percentage || 0}%</span>
                    </div>
                  </td>
                  <td className={`px-5 py-4 text-sm ${darkMode ? 'text-gray-300' : 'text-gray-700'}`}>{s.academic_performance || 0}%</td>
                  <td className="px-5 py-4"><span className={riskBadge(s.risk_level)}>{s.risk_level || 'N/A'}</span></td>
                  <td className="px-5 py-4">
                    <div className="flex items-center gap-1">
                      <button onClick={() => setShowProfile(s)} className={`p-1.5 rounded-lg transition-colors ${darkMode ? 'hover:bg-white/10 text-gray-400' : 'hover:bg-gray-100 text-gray-500'}`}>
                        <Eye className="w-4 h-4" />
                      </button>
                      {user?.role !== 'counselor' && (
                        <>
                          <button onClick={() => openEdit(s)} className={`p-1.5 rounded-lg transition-colors ${darkMode ? 'hover:bg-white/10 text-gray-400' : 'hover:bg-gray-100 text-gray-500'}`}>
                            <Edit2 className="w-4 h-4" />
                          </button>
                          <button onClick={() => handleDelete(getStudentId(s))} className="p-1.5 rounded-lg hover:bg-red-500/10 text-red-400 transition-colors">
                            <Trash2 className="w-4 h-4" />
                          </button>
                        </>
                      )}
                    </div>
                  </td>
                </motion.tr>
              ))}
            </tbody>
          </table>
        </div>

        {/* Pagination */}
        {!loading && filtered.length > 0 && (
          <div className={`flex items-center justify-between px-5 py-3 border-t ${darkMode ? 'border-white/[0.06]' : 'border-gray-100'}`}>
            <p className={`text-sm ${darkMode ? 'text-gray-400' : 'text-gray-500'}`}>
              Showing {(page - 1) * perPage + 1}-{Math.min(page * perPage, filtered.length)} of {filtered.length}
            </p>
            <div className="flex items-center gap-1">
              <button onClick={() => setPage(Math.max(1, page - 1))} disabled={page === 1}
                className={`p-1.5 rounded-lg transition-colors disabled:opacity-30 ${darkMode ? 'hover:bg-white/10 text-gray-400' : 'hover:bg-gray-100 text-gray-500'}`}>
                <ChevronLeft className="w-4 h-4" />
              </button>
              {[...Array(totalPages)].map((_, i) => (
                <button key={i} onClick={() => setPage(i + 1)}
                  className={`w-8 h-8 rounded-lg text-sm font-medium transition-colors
                    ${page === i + 1 ? 'gradient-primary text-white' : darkMode ? 'text-gray-400 hover:bg-white/10' : 'text-gray-600 hover:bg-gray-100'}`}>
                  {i + 1}
                </button>
              ))}
              <button onClick={() => setPage(Math.min(totalPages, page + 1))} disabled={page === totalPages}
                className={`p-1.5 rounded-lg transition-colors disabled:opacity-30 ${darkMode ? 'hover:bg-white/10 text-gray-400' : 'hover:bg-gray-100 text-gray-500'}`}>
                <ChevronRight className="w-4 h-4" />
              </button>
            </div>
          </div>
        )}
      </div>

      {/* Add/Edit Modal */}
      <AnimatePresence>
        {showModal && (
          <motion.div initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }}
            className="fixed inset-0 bg-black/60 backdrop-blur-sm z-50 flex items-center justify-center p-4" onClick={() => setShowModal(false)}>
            <motion.div initial={{ scale: 0.95, opacity: 0 }} animate={{ scale: 1, opacity: 1 }} exit={{ scale: 0.95, opacity: 0 }}
              onClick={(e) => e.stopPropagation()}
              className={`w-full max-w-2xl max-h-[90vh] overflow-y-auto rounded-2xl ${darkMode ? 'bg-dark-800 border border-white/10' : 'bg-white'} p-6`}>
              <div className="flex items-center justify-between mb-6">
                <h2 className={`text-xl font-bold ${darkMode ? 'text-white' : 'text-gray-900'}`}>
                  {editingId ? 'Edit Student' : 'Add New Student'}
                </h2>
                <button onClick={() => setShowModal(false)} className={`p-2 rounded-xl ${darkMode ? 'hover:bg-white/10 text-gray-400' : 'hover:bg-gray-100 text-gray-500'}`}>
                  <X className="w-5 h-5" />
                </button>
              </div>

              <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                {[
                  { key: 'name', label: 'Full Name', type: 'text', placeholder: 'Student name' },
                  { key: 'roll_number', label: 'Roll Number', type: 'text', placeholder: 'e.g. STU009' },
                  { key: 'age', label: 'Age', type: 'number', placeholder: 'Age' },
                  { key: 'class_name', label: 'Class', type: 'text', placeholder: 'e.g. 10A' },
                  { key: 'parent_name', label: 'Parent Name', type: 'text', placeholder: 'Parent name' },
                  { key: 'parent_contact', label: 'Parent Contact', type: 'text', placeholder: 'Phone number' },
                  { key: 'family_income', label: 'Family Income (₹)', type: 'number', placeholder: 'Monthly income' },
                  { key: 'attendance_percentage', label: 'Attendance %', type: 'number', placeholder: '0-100' },
                  { key: 'academic_performance', label: 'Academic Performance %', type: 'number', placeholder: '0-100' },
                  { key: 'extracurricular', label: 'Extracurricular', type: 'text', placeholder: 'Activities' },
                ].map(f => (
                  <div key={f.key}>
                    <label className={`block text-sm font-medium mb-1.5 ${darkMode ? 'text-gray-300' : 'text-gray-700'}`}>{f.label}</label>
                    <input type={f.type} value={form[f.key] || ''} onChange={(e) => setForm({ ...form, [f.key]: e.target.value })}
                      placeholder={f.placeholder}
                      className={`w-full px-3 py-2.5 rounded-xl text-sm border ${darkMode ? 'bg-white/5 border-white/10 text-white placeholder-gray-500' : 'bg-gray-50 border-gray-200 text-gray-900 placeholder-gray-400'} focus:outline-none focus:border-primary-500 transition-all`} />
                  </div>
                ))}

                <div>
                  <label className={`block text-sm font-medium mb-1.5 ${darkMode ? 'text-gray-300' : 'text-gray-700'}`}>Gender</label>
                  <select value={form.gender} onChange={(e) => setForm({ ...form, gender: e.target.value })}
                    className={`w-full px-3 py-2.5 rounded-xl text-sm border ${darkMode ? 'bg-white/5 border-white/10 text-white' : 'bg-gray-50 border-gray-200 text-gray-700'}`}>
                    <option value="male">Male</option>
                    <option value="female">Female</option>
                  </select>
                </div>

                <div>
                  <label className={`block text-sm font-medium mb-1.5 ${darkMode ? 'text-gray-300' : 'text-gray-700'}`}>Health Status</label>
                  <select value={form.health_status} onChange={(e) => setForm({ ...form, health_status: e.target.value })}
                    className={`w-full px-3 py-2.5 rounded-xl text-sm border ${darkMode ? 'bg-white/5 border-white/10 text-white' : 'bg-gray-50 border-gray-200 text-gray-700'}`}>
                    <option value="good">Good</option>
                    <option value="fair">Fair</option>
                    <option value="poor">Poor</option>
                  </select>
                </div>

                <div>
                  <label className={`block text-sm font-medium mb-1.5 ${darkMode ? 'text-gray-300' : 'text-gray-700'}`}>Internet Access</label>
                  <select value={form.internet_access} onChange={(e) => setForm({ ...form, internet_access: e.target.value })}
                    className={`w-full px-3 py-2.5 rounded-xl text-sm border ${darkMode ? 'bg-white/5 border-white/10 text-white' : 'bg-gray-50 border-gray-200 text-gray-700'}`}>
                    <option value="yes">Yes</option>
                    <option value="no">No</option>
                  </select>
                </div>

                <div className="md:col-span-2">
                  <label className={`block text-sm font-medium mb-1.5 ${darkMode ? 'text-gray-300' : 'text-gray-700'}`}>Address</label>
                  <textarea value={form.address || ''} onChange={(e) => setForm({ ...form, address: e.target.value })}
                    rows={2} placeholder="Full address"
                    className={`w-full px-3 py-2.5 rounded-xl text-sm border resize-none ${darkMode ? 'bg-white/5 border-white/10 text-white placeholder-gray-500' : 'bg-gray-50 border-gray-200 text-gray-900 placeholder-gray-400'} focus:outline-none focus:border-primary-500 transition-all`} />
                </div>
              </div>

              <div className="flex justify-end gap-3 mt-6">
                <button onClick={() => setShowModal(false)}
                  className={`px-4 py-2.5 rounded-xl text-sm font-medium ${darkMode ? 'bg-white/5 text-gray-300 hover:bg-white/10' : 'bg-gray-100 text-gray-700 hover:bg-gray-200'} transition-colors`}>
                  Cancel
                </button>
                <button onClick={handleSave} disabled={saving}
                  className="px-6 py-2.5 rounded-xl text-sm font-medium gradient-primary text-white hover:shadow-lg hover:shadow-primary-500/25 transition-all disabled:opacity-50">
                  {saving ? <Loader2 className="w-4 h-4 animate-spin" /> : editingId ? 'Update Student' : 'Add Student'}
                </button>
              </div>
            </motion.div>
          </motion.div>
        )}
      </AnimatePresence>

      {/* Profile Modal */}
      <AnimatePresence>
        {showProfile && (
          <motion.div initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }}
            className="fixed inset-0 bg-black/60 backdrop-blur-sm z-50 flex items-center justify-center p-4" onClick={() => setShowProfile(null)}>
            <motion.div initial={{ scale: 0.95, opacity: 0 }} animate={{ scale: 1, opacity: 1 }} exit={{ scale: 0.95, opacity: 0 }}
              onClick={(e) => e.stopPropagation()}
              className={`w-full max-w-lg rounded-2xl ${darkMode ? 'bg-dark-800 border border-white/10' : 'bg-white'} p-6`}>
              <div className="flex items-center justify-between mb-6">
                <h2 className={`text-xl font-bold ${darkMode ? 'text-white' : 'text-gray-900'}`}>Student Profile</h2>
                <button onClick={() => setShowProfile(null)} className={`p-2 rounded-xl ${darkMode ? 'hover:bg-white/10 text-gray-400' : 'hover:bg-gray-100 text-gray-500'}`}>
                  <X className="w-5 h-5" />
                </button>
              </div>

              <div className="flex items-center gap-4 mb-6">
                <div className={`w-16 h-16 rounded-2xl flex items-center justify-center text-2xl font-bold text-white ${showProfile.gender === 'male' ? 'bg-blue-500' : 'bg-purple-500'}`}>
                  {showProfile.name.charAt(0)}
                </div>
                <div>
                  <h3 className={`text-lg font-semibold ${darkMode ? 'text-white' : 'text-gray-900'}`}>{showProfile.name}</h3>
                  <p className={`text-sm ${darkMode ? 'text-gray-400' : 'text-gray-500'}`}>{showProfile.roll_number} • {showProfile.class_name}</p>
                  <span className={riskBadge(showProfile.risk_level)}>{showProfile.risk_level || 'N/A'} risk</span>
                </div>
              </div>

              <div className="grid grid-cols-2 gap-4">
                {[
                  ['Age', showProfile.age],
                  ['Gender', showProfile.gender],
                  ['Attendance', `${showProfile.attendance_percentage || 0}%`],
                  ['Performance', `${showProfile.academic_performance || 0}%`],
                  ['Parent', showProfile.parent_name],
                  ['Contact', showProfile.parent_contact],
                  ['Income', `₹${Number(showProfile.family_income || 0).toLocaleString()}`],
                  ['Health', showProfile.health_status],
                  ['Internet', showProfile.internet_access],
                  ['Activities', showProfile.extracurricular || 'None'],
                ].map(([label, value]) => (
                  <div key={label}>
                    <p className={`text-xs ${darkMode ? 'text-gray-500' : 'text-gray-400'}`}>{label}</p>
                    <p className={`text-sm font-medium capitalize ${darkMode ? 'text-gray-200' : 'text-gray-800'}`}>{value}</p>
                  </div>
                ))}
              </div>

              {/* Counseling History & Remarks */}
              {showProfile.counseling_sessions && showProfile.counseling_sessions.length > 0 && (
                <div className="mt-6">
                  <div className="flex items-center gap-2 mb-3">
                    <HeartHandshake className={`w-4 h-4 ${darkMode ? 'text-accent-400' : 'text-purple-500'}`} />
                    <h4 className={`text-sm font-semibold ${darkMode ? 'text-white' : 'text-gray-900'}`}>Counseling History & Remarks</h4>
                  </div>
                  <div className="space-y-3 max-h-48 overflow-y-auto">
                    {showProfile.counseling_sessions.map((session, idx) => (
                      <div key={session._id || idx} className={`p-3 rounded-xl border ${darkMode ? 'bg-white/[0.03] border-white/[0.06]' : 'bg-gray-50 border-gray-100'}`}>
                        <div className="flex items-center justify-between mb-1">
                          <span className={`text-xs font-medium px-2 py-0.5 rounded-full border ${
                            session.status === 'completed' ? 'bg-green-500/20 text-green-400 border-green-500/30' :
                            session.status === 'follow-up' ? 'bg-yellow-500/20 text-yellow-400 border-yellow-500/30' :
                            'bg-blue-500/20 text-blue-400 border-blue-500/30'
                          }`}>{session.status}</span>
                          <span className={`text-xs ${darkMode ? 'text-gray-500' : 'text-gray-400'}`}>{session.session_date}</span>
                        </div>
                        <p className={`text-xs mt-1 ${darkMode ? 'text-gray-400' : 'text-gray-500'}`}><strong>Type:</strong> {session.type}</p>
                        <p className={`text-xs mt-1 ${darkMode ? 'text-gray-400' : 'text-gray-500'}`}><strong>Notes:</strong> {session.notes}</p>
                        {session.counselor && <p className={`text-xs mt-1 ${darkMode ? 'text-gray-500' : 'text-gray-400'}`}>By: {session.counselor.name}</p>}
                        {session.remarks && (
                          <div className={`mt-2 flex items-start gap-1.5 p-2 rounded-lg ${darkMode ? 'bg-accent-500/10 border border-accent-500/20' : 'bg-purple-50 border border-purple-100'}`}>
                            <MessageSquare className={`w-3.5 h-3.5 mt-0.5 flex-shrink-0 ${darkMode ? 'text-accent-400' : 'text-purple-500'}`} />
                            <p className={`text-xs ${darkMode ? 'text-accent-300' : 'text-purple-700'}`}><strong>Remarks:</strong> {session.remarks}</p>
                          </div>
                        )}
                      </div>
                    ))}
                  </div>
                </div>
              )}
            </motion.div>
          </motion.div>
        )}
      </AnimatePresence>
    </div>
  );
}
