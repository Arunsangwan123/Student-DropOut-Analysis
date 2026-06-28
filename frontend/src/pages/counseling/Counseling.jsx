import { useState, useEffect } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { HeartHandshake, Plus, X, Calendar, User, MessageSquare, Clock, Loader2, Edit3, CheckCircle } from 'lucide-react';
import { useTheme } from '../../contexts/ThemeContext';
import api from '../../api/axios';
import toast from 'react-hot-toast';

export default function Counseling() {
  const { darkMode } = useTheme();
  const [sessions, setSessions] = useState([]);
  const [students, setStudents] = useState([]);
  const [loading, setLoading] = useState(true);
  const [showModal, setShowModal] = useState(false);
  const [showRemarksModal, setShowRemarksModal] = useState(null); // session to add remarks to
  const [selectedSession, setSelectedSession] = useState(null);
  const [saving, setSaving] = useState(false);
  const [form, setForm] = useState({ student_id: '', type: 'Behavioral', notes: '', session_date: new Date().toISOString().split('T')[0], follow_up_date: '' });
  const [remarksForm, setRemarksForm] = useState({ remarks: '', follow_up_date: '' });

  useEffect(() => {
    fetchData();
  }, []);

  const fetchData = async () => {
    try {
      setLoading(true);
      const [sessionsRes, studentsRes] = await Promise.all([
        api.get('/counseling'),
        api.get('/students?all=true'),
      ]);
      setSessions(sessionsRes.data || []);
      setStudents(studentsRes.data?.data || studentsRes.data || []);
    } catch (err) {
      console.error(err);
      toast.error('Failed to load data');
    } finally {
      setLoading(false);
    }
  };

  const statusStyles = {
    completed: 'bg-green-500/20 text-green-400 border-green-500/30',
    'follow-up': 'bg-yellow-500/20 text-yellow-400 border-yellow-500/30',
    'in-progress': 'bg-blue-500/20 text-blue-400 border-blue-500/30',
  };

  const handleSchedule = async () => {
    if (!form.student_id || !form.notes) { toast.error('Select a student and add session notes'); return; }
    setSaving(true);
    try {
      const res = await api.post('/counseling', form);
      setSessions([res.data, ...sessions]);
      setShowModal(false);
      setForm({ student_id: '', type: 'Behavioral', notes: '', session_date: new Date().toISOString().split('T')[0], follow_up_date: '' });
      toast.success('Session scheduled successfully');
    } catch (err) {
      const msg = err.response?.data?.message || 'Failed to schedule session';
      toast.error(msg);
    } finally {
      setSaving(false);
    }
  };

  const openRemarksModal = (session) => {
    setRemarksForm({ remarks: session.remarks || '', follow_up_date: session.follow_up_date || '' });
    setShowRemarksModal(session);
  };

  const handleSaveRemarks = async () => {
    if (!remarksForm.remarks) { toast.error('Please enter remarks'); return; }
    setSaving(true);
    try {
      const sessionId = showRemarksModal._id || showRemarksModal.id;
      const res = await api.put(`/counseling/${sessionId}`, remarksForm);
      setSessions(sessions.map(s => (s._id || s.id) === sessionId ? res.data : s));
      setShowRemarksModal(null);
      toast.success('Remarks saved successfully');
    } catch (err) {
      const msg = err.response?.data?.message || 'Failed to save remarks';
      toast.error(msg);
    } finally {
      setSaving(false);
    }
  };

  const handleCloseSession = async (session) => {
    if (!confirm('Are you sure you want to close this session?')) return;
    setSaving(true);
    try {
      const sessionId = session._id || session.id;
      const res = await api.put(`/counseling/${sessionId}`, { status: 'completed' });
      setSessions(sessions.map(s => (s._id || s.id) === sessionId ? res.data : s));
      toast.success('Session closed successfully');
    } catch (err) {
      const msg = err.response?.data?.message || 'Failed to close session';
      toast.error(msg);
    } finally {
      setSaving(false);
    }
  };

  const getStudentName = (session) => session.student?.name || 'Unknown';
  const getCounselorName = (session) => session.counselor?.name || 'N/A';

  return (
    <div className="space-y-6">
      <div className="flex flex-col md:flex-row md:items-center md:justify-between gap-4">
        <div>
          <h1 className={`text-2xl font-bold ${darkMode ? 'text-white' : 'text-gray-900'}`}>Counseling & Intervention</h1>
          <p className={`text-sm mt-1 ${darkMode ? 'text-gray-400' : 'text-gray-500'}`}>Schedule sessions, track progress, and add remarks</p>
        </div>
        <button onClick={() => setShowModal(true)}
          className="flex items-center gap-2 px-4 py-2.5 rounded-xl gradient-primary text-white font-medium text-sm hover:shadow-lg transition-all">
          <Plus className="w-4 h-4" /> Schedule Session
        </button>
      </div>

      {/* Stats */}
      <div className="grid grid-cols-1 md:grid-cols-4 gap-4">
        {[
          { label: 'Total Sessions', value: sessions.length, color: 'from-blue-500 to-cyan-500' },
          { label: 'Completed', value: sessions.filter(s => s.status === 'completed').length, color: 'from-green-500 to-emerald-500' },
          { label: 'Follow-up Required', value: sessions.filter(s => s.status === 'follow-up').length, color: 'from-yellow-500 to-orange-500' },
          { label: 'In Progress', value: sessions.filter(s => s.status === 'in-progress').length, color: 'from-purple-500 to-pink-500' },
        ].map(s => (
          <div key={s.label} className={`rounded-2xl p-5 ${darkMode ? 'bg-white/[0.03] border border-white/[0.06]' : 'bg-white border border-gray-100'}`}>
            <p className={`text-sm ${darkMode ? 'text-gray-400' : 'text-gray-500'}`}>{s.label}</p>
            <p className={`text-2xl font-bold mt-1 ${darkMode ? 'text-white' : 'text-gray-900'}`}>{s.value}</p>
          </div>
        ))}
      </div>

      {/* Sessions Timeline */}
      {loading ? (
        <div className="flex justify-center py-12"><Loader2 className="w-8 h-8 animate-spin text-gray-400" /></div>
      ) : sessions.length === 0 ? (
        <div className={`text-center py-12 ${darkMode ? 'text-gray-500' : 'text-gray-400'}`}>
          <HeartHandshake className="w-12 h-12 mx-auto mb-3 opacity-30" />
          <p>No counseling sessions yet. Schedule one to get started.</p>
        </div>
      ) : (
        <div className="space-y-4">
          {sessions.map((s, i) => (
            <motion.div key={s._id || s.id || i} initial={{ opacity: 0, x: -20 }} animate={{ opacity: 1, x: 0 }} transition={{ delay: i * 0.05 }}
              className={`rounded-2xl p-5 transition-all hover:shadow-md ${darkMode ? 'bg-white/[0.03] border border-white/[0.06] hover:border-white/[0.12]' : 'bg-white border border-gray-100 hover:border-gray-200'}`}>
              <div className="flex flex-col md:flex-row md:items-center gap-4">
                <div className="flex-1 cursor-pointer" onClick={() => setSelectedSession(s)}>
                  <div className="flex items-center gap-3 mb-2">
                    <HeartHandshake className={`w-5 h-5 ${darkMode ? 'text-accent-400' : 'text-purple-500'}`} />
                    <h3 className={`font-semibold ${darkMode ? 'text-white' : 'text-gray-900'}`}>{getStudentName(s)}</h3>
                    <span className={`px-2.5 py-0.5 rounded-full text-xs font-medium border ${statusStyles[s.status] || statusStyles['in-progress']}`}>{s.status}</span>
                  </div>
                  <div className="flex flex-wrap items-center gap-4 text-sm">
                    <span className={`flex items-center gap-1 ${darkMode ? 'text-gray-400' : 'text-gray-500'}`}><Calendar className="w-3.5 h-3.5" />{s.session_date}</span>
                    <span className={`flex items-center gap-1 ${darkMode ? 'text-gray-400' : 'text-gray-500'}`}><User className="w-3.5 h-3.5" />{getCounselorName(s)}</span>
                    <span className={`px-2 py-0.5 rounded-lg text-xs ${darkMode ? 'bg-white/5 text-gray-400' : 'bg-gray-100 text-gray-600'}`}>{s.type}</span>
                  </div>
                  <p className={`text-sm mt-2 ${darkMode ? 'text-gray-400' : 'text-gray-500'}`}>{s.notes}</p>
                  {s.remarks && (
                    <div className={`mt-2 flex items-start gap-1.5 p-2 rounded-lg ${darkMode ? 'bg-accent-500/10 border border-accent-500/20' : 'bg-purple-50 border border-purple-100'}`}>
                      <MessageSquare className={`w-3.5 h-3.5 mt-0.5 flex-shrink-0 ${darkMode ? 'text-accent-400' : 'text-purple-500'}`} />
                      <p className={`text-xs ${darkMode ? 'text-accent-300' : 'text-purple-700'}`}><strong>Remarks:</strong> {s.remarks}</p>
                    </div>
                  )}
                </div>
                <div className="flex items-center gap-2">
                  {s.follow_up_date && (
                    <div className={`flex items-center gap-2 px-3 py-2 rounded-xl ${darkMode ? 'bg-yellow-500/10 border border-yellow-500/20' : 'bg-yellow-50 border border-yellow-100'}`}>
                      <Clock className="w-4 h-4 text-yellow-400" />
                      <div>
                        <p className="text-xs text-yellow-400 font-medium">Follow-up</p>
                        <p className={`text-xs ${darkMode ? 'text-gray-400' : 'text-gray-500'}`}>{s.follow_up_date}</p>
                      </div>
                    </div>
                  )}
                  {s.status !== 'completed' && (
                    <button onClick={(e) => { e.stopPropagation(); handleCloseSession(s); }}
                      className={`flex items-center gap-1.5 px-3 py-2 rounded-xl text-xs font-medium transition-all ${darkMode ? 'bg-green-500/10 text-green-400 border border-green-500/20 hover:bg-green-500/20' : 'bg-green-50 text-green-600 border border-green-100 hover:bg-green-100'}`}>
                      <CheckCircle className="w-3.5 h-3.5" />
                      Close Session
                    </button>
                  )}
                  <button onClick={(e) => { e.stopPropagation(); openRemarksModal(s); }}
                    className={`flex items-center gap-1.5 px-3 py-2 rounded-xl text-xs font-medium transition-all ${
                      s.remarks
                        ? (darkMode ? 'bg-white/5 text-gray-300 hover:bg-white/10' : 'bg-gray-100 text-gray-700 hover:bg-gray-200')
                        : 'gradient-primary text-white hover:shadow-lg'
                    }`}>
                    <Edit3 className="w-3.5 h-3.5" />
                    {s.remarks ? 'Edit Remarks' : 'Add Remarks'}
                  </button>
                </div>
              </div>
            </motion.div>
          ))}
        </div>
      )}

      {/* Schedule Session Modal */}
      <AnimatePresence>
        {showModal && (
          <motion.div initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }}
            className="fixed inset-0 bg-black/60 backdrop-blur-sm z-50 flex items-center justify-center p-4" onClick={() => setShowModal(false)}>
            <motion.div initial={{ scale: 0.95 }} animate={{ scale: 1 }} exit={{ scale: 0.95 }} onClick={e => e.stopPropagation()}
              className={`w-full max-w-md rounded-2xl ${darkMode ? 'bg-dark-800 border border-white/10' : 'bg-white'} p-6`}>
              <div className="flex items-center justify-between mb-6">
                <h2 className={`text-xl font-bold ${darkMode ? 'text-white' : 'text-gray-900'}`}>Schedule Counseling Session</h2>
                <button onClick={() => setShowModal(false)}><X className="w-5 h-5" /></button>
              </div>
              <div className="space-y-4">
                <div>
                  <label className={`block text-sm font-medium mb-1.5 ${darkMode ? 'text-gray-300' : 'text-gray-700'}`}>Student *</label>
                  <select value={form.student_id} onChange={e => setForm({ ...form, student_id: e.target.value })}
                    className={`w-full px-3 py-2.5 rounded-xl text-sm border ${darkMode ? 'bg-dark-800 border-white/10 text-white' : 'bg-gray-50 border-gray-200 text-gray-700'}`}>
                    <option value="" className={darkMode ? 'bg-dark-800 text-white' : 'bg-white text-gray-700'}>Select a student...</option>
                    {students.map(st => (
                      <option key={st._id || st.id} value={st._id || st.id} className={darkMode ? 'bg-dark-800 text-white' : 'bg-white text-gray-700'}>
                        {st.name} ({st.roll_number}) - {st.class_name}
                      </option>
                    ))}
                  </select>
                </div>
                <div>
                  <label className={`block text-sm font-medium mb-1.5 ${darkMode ? 'text-gray-300' : 'text-gray-700'}`}>Session Date *</label>
                  <input type="date" value={form.session_date} onChange={e => setForm({ ...form, session_date: e.target.value })}
                    className={`w-full px-3 py-2.5 rounded-xl text-sm border ${darkMode ? 'bg-white/5 border-white/10 text-white' : 'bg-gray-50 border-gray-200 text-gray-900'}`} />
                </div>
                <div>
                  <label className={`block text-sm font-medium mb-1.5 ${darkMode ? 'text-gray-300' : 'text-gray-700'}`}>Type</label>
                  <select value={form.type} onChange={e => setForm({ ...form, type: e.target.value })}
                    className={`w-full px-3 py-2.5 rounded-xl text-sm border ${darkMode ? 'bg-white/5 border-white/10 text-white' : 'bg-gray-50 border-gray-200 text-gray-700'}`}>
                    {['Behavioral', 'Academic', 'Emotional', 'Career', 'Family'].map(t => <option key={t}>{t}</option>)}
                  </select>
                </div>
                <div>
                  <label className={`block text-sm font-medium mb-1.5 ${darkMode ? 'text-gray-300' : 'text-gray-700'}`}>Session Notes *</label>
                  <textarea value={form.notes} onChange={e => setForm({ ...form, notes: e.target.value })} rows={3}
                    placeholder="Describe the reason/agenda for this session..."
                    className={`w-full px-3 py-2.5 rounded-xl text-sm border resize-none ${darkMode ? 'bg-white/5 border-white/10 text-white placeholder-gray-500' : 'bg-gray-50 border-gray-200 text-gray-900 placeholder-gray-400'}`} />
                </div>
                <div>
                  <label className={`block text-sm font-medium mb-1.5 ${darkMode ? 'text-gray-300' : 'text-gray-700'}`}>Follow-up Date (optional)</label>
                  <input type="date" value={form.follow_up_date} onChange={e => setForm({ ...form, follow_up_date: e.target.value })}
                    className={`w-full px-3 py-2.5 rounded-xl text-sm border ${darkMode ? 'bg-white/5 border-white/10 text-white' : 'bg-gray-50 border-gray-200 text-gray-900'}`} />
                </div>
              </div>
              <div className="flex justify-end gap-3 mt-6">
                <button onClick={() => setShowModal(false)} className={`px-4 py-2.5 rounded-xl text-sm ${darkMode ? 'bg-white/5 text-gray-300' : 'bg-gray-100 text-gray-700'}`}>Cancel</button>
                <button onClick={handleSchedule} disabled={saving}
                  className="px-6 py-2.5 rounded-xl text-sm font-medium gradient-primary text-white flex items-center gap-2">
                  {saving && <Loader2 className="w-4 h-4 animate-spin" />}
                  Schedule Session
                </button>
              </div>
            </motion.div>
          </motion.div>
        )}
      </AnimatePresence>

      {/* Add/Edit Remarks Modal */}
      <AnimatePresence>
        {showRemarksModal && (
          <motion.div initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }}
            className="fixed inset-0 bg-black/60 backdrop-blur-sm z-50 flex items-center justify-center p-4" onClick={() => setShowRemarksModal(null)}>
            <motion.div initial={{ scale: 0.95 }} animate={{ scale: 1 }} exit={{ scale: 0.95 }} onClick={e => e.stopPropagation()}
              className={`w-full max-w-md rounded-2xl ${darkMode ? 'bg-dark-800 border border-white/10' : 'bg-white'} p-6`}>
              <div className="flex items-center justify-between mb-6">
                <h2 className={`text-xl font-bold ${darkMode ? 'text-white' : 'text-gray-900'}`}>
                  {showRemarksModal.remarks ? 'Edit Remarks' : 'Add Remarks'}
                </h2>
                <button onClick={() => setShowRemarksModal(null)}><X className="w-5 h-5" /></button>
              </div>

              <div className={`p-3 rounded-xl mb-4 ${darkMode ? 'bg-white/[0.03] border border-white/[0.06]' : 'bg-gray-50 border border-gray-100'}`}>
                <p className={`text-sm font-medium ${darkMode ? 'text-white' : 'text-gray-900'}`}>{getStudentName(showRemarksModal)}</p>
                <p className={`text-xs mt-1 ${darkMode ? 'text-gray-400' : 'text-gray-500'}`}>{showRemarksModal.type} session on {showRemarksModal.session_date}</p>
              </div>

              <div className="space-y-4">
                <div>
                  <label className={`block text-sm font-medium mb-1.5 ${darkMode ? 'text-gray-300' : 'text-gray-700'}`}>Remarks *</label>
                  <textarea value={remarksForm.remarks} onChange={e => setRemarksForm({ ...remarksForm, remarks: e.target.value })} rows={4}
                    placeholder="Enter your observations and recommendations..."
                    className={`w-full px-3 py-2.5 rounded-xl text-sm border resize-none ${darkMode ? 'bg-white/5 border-white/10 text-white placeholder-gray-500' : 'bg-gray-50 border-gray-200 text-gray-900 placeholder-gray-400'}`} />
                </div>
                <div>
                  <label className={`block text-sm font-medium mb-1.5 ${darkMode ? 'text-gray-300' : 'text-gray-700'}`}>Follow-up Date (optional)</label>
                  <input type="date" value={remarksForm.follow_up_date} onChange={e => setRemarksForm({ ...remarksForm, follow_up_date: e.target.value })}
                    className={`w-full px-3 py-2.5 rounded-xl text-sm border ${darkMode ? 'bg-white/5 border-white/10 text-white' : 'bg-gray-50 border-gray-200 text-gray-900'}`} />
                </div>
              </div>
              <div className="flex justify-end gap-3 mt-6">
                <button onClick={() => setShowRemarksModal(null)} className={`px-4 py-2.5 rounded-xl text-sm ${darkMode ? 'bg-white/5 text-gray-300' : 'bg-gray-100 text-gray-700'}`}>Cancel</button>
                <button onClick={handleSaveRemarks} disabled={saving}
                  className="px-6 py-2.5 rounded-xl text-sm font-medium gradient-primary text-white flex items-center gap-2">
                  {saving && <Loader2 className="w-4 h-4 animate-spin" />}
                  Save Remarks
                </button>
              </div>
            </motion.div>
          </motion.div>
        )}
      </AnimatePresence>

      {/* Detail Modal */}
      <AnimatePresence>
        {selectedSession && (
          <motion.div initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }}
            className="fixed inset-0 bg-black/60 backdrop-blur-sm z-50 flex items-center justify-center p-4" onClick={() => setSelectedSession(null)}>
            <motion.div initial={{ scale: 0.95 }} animate={{ scale: 1 }} exit={{ scale: 0.95 }} onClick={e => e.stopPropagation()}
              className={`w-full max-w-md rounded-2xl ${darkMode ? 'bg-dark-800 border border-white/10' : 'bg-white'} p-6`}>
              <h2 className={`text-xl font-bold mb-4 ${darkMode ? 'text-white' : 'text-gray-900'}`}>Session Details</h2>
              <div className="space-y-3">
                {[
                  ['Student', getStudentName(selectedSession)],
                  ['Class', selectedSession.student?.class_name || 'N/A'],
                  ['Counselor', getCounselorName(selectedSession)],
                  ['Date', selectedSession.session_date],
                  ['Type', selectedSession.type],
                  ['Status', selectedSession.status],
                  ['Notes', selectedSession.notes],
                  ['Remarks', selectedSession.remarks || 'No remarks yet'],
                  ['Follow-up', selectedSession.follow_up_date || 'N/A'],
                ].map(([k, v]) => (
                  <div key={k}>
                    <p className={`text-xs ${darkMode ? 'text-gray-500' : 'text-gray-400'}`}>{k}</p>
                    <p className={`text-sm ${darkMode ? 'text-gray-200' : 'text-gray-800'}`}>{v}</p>
                  </div>
                ))}
              </div>
              <button onClick={() => setSelectedSession(null)} className="w-full mt-6 py-2.5 rounded-xl text-sm font-medium gradient-primary text-white">Close</button>
            </motion.div>
          </motion.div>
        )}
      </AnimatePresence>
    </div>
  );
}
