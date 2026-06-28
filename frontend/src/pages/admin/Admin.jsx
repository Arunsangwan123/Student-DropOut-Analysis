import { useState } from 'react';
import { motion } from 'framer-motion';
import { Shield, Users, GraduationCap, Settings, Activity, Edit2, Trash2, Plus, X, Eye, EyeOff } from 'lucide-react';
import { useTheme } from '../../contexts/ThemeContext';
import toast from 'react-hot-toast';

const dummyUsers = [
  { id: 1, name: 'Admin User', email: 'admin@school.edu', role: 'admin', status: 'active', lastLogin: '2024-03-15 10:30' },
  { id: 2, name: 'Mrs. Sharma', email: 'teacher@school.edu', role: 'teacher', status: 'active', lastLogin: '2024-03-15 09:15' },
  { id: 3, name: 'Dr. Meena', email: 'counselor@school.edu', role: 'counselor', status: 'active', lastLogin: '2024-03-14 14:20' },
  { id: 4, name: 'Mr. Verma', email: 'verma@school.edu', role: 'teacher', status: 'inactive', lastLogin: '2024-02-28 11:00' },
];

const activityLogs = [
  { id: 1, user: 'Admin User', action: 'Added new student Kavya Nair', time: '10 min ago' },
  { id: 2, user: 'Mrs. Sharma', action: 'Updated Class 10A attendance', time: '1 hour ago' },
  { id: 3, user: 'Dr. Meena', action: 'Completed counseling session', time: '2 hours ago' },
  { id: 4, user: 'Admin User', action: 'Generated monthly report', time: '3 hours ago' },
  { id: 5, user: 'Admin User', action: 'Updated system settings', time: '5 hours ago' },
  { id: 6, user: 'Mrs. Sharma', action: 'Added marks for Class 10A', time: '1 day ago' },
];

export default function Admin() {
  const { darkMode } = useTheme();
  const [tab, setTab] = useState('users');
  const [users, setUsers] = useState(dummyUsers);
  const [showAddUser, setShowAddUser] = useState(false);
  const [userForm, setUserForm] = useState({ name: '', email: '', role: 'teacher', password: '' });

  const handleAddUser = () => {
    if (!userForm.name || !userForm.email || !userForm.password) {
      toast.error('Fill all required fields'); return;
    }
    setUsers([...users, { id: Date.now(), ...userForm, status: 'active', lastLogin: 'Never' }]);
    setShowAddUser(false);
    setUserForm({ name: '', email: '', role: 'teacher', password: '' });
    toast.success('User created successfully');
  };

  const deleteUser = (id) => {
    if (confirm('Delete this user?')) {
      setUsers(users.filter(u => u.id !== id));
      toast.success('User deleted');
    }
  };

  const tabs = [
    { id: 'users', label: 'Users', icon: Users },
    { id: 'activity', label: 'Activity Logs', icon: Activity },
    { id: 'settings', label: 'Settings', icon: Settings },
  ];

  return (
    <div className="space-y-6">
      <div className="flex flex-col md:flex-row md:items-center md:justify-between gap-4">
        <div>
          <h1 className={`text-2xl font-bold ${darkMode ? 'text-white' : 'text-gray-900'}`}>Admin Panel</h1>
          <p className={`text-sm mt-1 ${darkMode ? 'text-gray-400' : 'text-gray-500'}`}>Manage users, system settings, and view activity</p>
        </div>
      </div>

      {/* Stats */}
      <div className="grid grid-cols-1 md:grid-cols-4 gap-4">
        {[
          { label: 'Total Users', value: users.length, icon: Users, gradient: 'from-blue-500 to-cyan-500' },
          { label: 'Admins', value: users.filter(u => u.role === 'admin').length, icon: Shield, gradient: 'from-purple-500 to-pink-500' },
          { label: 'Teachers', value: users.filter(u => u.role === 'teacher').length, icon: GraduationCap, gradient: 'from-green-500 to-emerald-500' },
          { label: 'Active Today', value: users.filter(u => u.status === 'active').length, icon: Activity, gradient: 'from-orange-500 to-yellow-500' },
        ].map(s => (
          <div key={s.label} className={`rounded-2xl p-5 ${darkMode ? 'bg-white/[0.03] border border-white/[0.06]' : 'bg-white border border-gray-100'}`}>
            <div className={`w-10 h-10 rounded-xl bg-gradient-to-br ${s.gradient} flex items-center justify-center mb-3`}>
              <s.icon className="w-5 h-5 text-white" />
            </div>
            <p className={`text-sm ${darkMode ? 'text-gray-400' : 'text-gray-500'}`}>{s.label}</p>
            <p className={`text-2xl font-bold mt-1 ${darkMode ? 'text-white' : 'text-gray-900'}`}>{s.value}</p>
          </div>
        ))}
      </div>

      {/* Tabs */}
      <div className={`flex gap-1 p-1 rounded-xl w-fit ${darkMode ? 'bg-white/5' : 'bg-gray-100'}`}>
        {tabs.map(t => (
          <button key={t.id} onClick={() => setTab(t.id)}
            className={`flex items-center gap-2 px-4 py-2 rounded-lg text-sm font-medium transition-all
              ${tab === t.id ? 'gradient-primary text-white' : darkMode ? 'text-gray-400 hover:text-white' : 'text-gray-600 hover:text-gray-900'}`}>
            <t.icon className="w-4 h-4" />{t.label}
          </button>
        ))}
      </div>

      {/* Users Tab */}
      {tab === 'users' && (
        <motion.div initial={{ opacity: 0 }} animate={{ opacity: 1 }} className="space-y-4">
          <div className="flex justify-end">
            <button onClick={() => setShowAddUser(true)}
              className="flex items-center gap-2 px-4 py-2.5 rounded-xl gradient-primary text-white font-medium text-sm">
              <Plus className="w-4 h-4" /> Add User
            </button>
          </div>

          <div className={`rounded-2xl overflow-hidden ${darkMode ? 'bg-white/[0.03] border border-white/[0.06]' : 'bg-white border border-gray-100'}`}>
            <table className="w-full">
              <thead>
                <tr className={`${darkMode ? 'bg-white/[0.03]' : 'bg-gray-50'}`}>
                  {['User', 'Role', 'Status', 'Last Login', 'Actions'].map(h => (
                    <th key={h} className={`px-5 py-3 text-left text-xs font-semibold uppercase ${darkMode ? 'text-gray-400' : 'text-gray-500'}`}>{h}</th>
                  ))}
                </tr>
              </thead>
              <tbody className={`divide-y ${darkMode ? 'divide-white/[0.04]' : 'divide-gray-100'}`}>
                {users.map(u => (
                  <tr key={u.id} className={`${darkMode ? 'hover:bg-white/[0.03]' : 'hover:bg-gray-50'}`}>
                    <td className="px-5 py-3">
                      <div className="flex items-center gap-3">
                        <div className="w-9 h-9 rounded-lg gradient-primary flex items-center justify-center text-white text-sm font-bold">
                          {u.name.charAt(0)}
                        </div>
                        <div>
                          <p className={`text-sm font-medium ${darkMode ? 'text-white' : 'text-gray-900'}`}>{u.name}</p>
                          <p className={`text-xs ${darkMode ? 'text-gray-500' : 'text-gray-400'}`}>{u.email}</p>
                        </div>
                      </div>
                    </td>
                    <td className="px-5 py-3">
                      <span className={`px-2.5 py-0.5 rounded-full text-xs font-medium capitalize
                        ${u.role === 'admin' ? 'bg-purple-500/20 text-purple-400 border border-purple-500/30' :
                          u.role === 'teacher' ? 'bg-blue-500/20 text-blue-400 border border-blue-500/30' :
                            'bg-green-500/20 text-green-400 border border-green-500/30'}`}>
                        {u.role}
                      </span>
                    </td>
                    <td className="px-5 py-3">
                      <span className={`px-2 py-0.5 rounded-full text-xs font-medium ${u.status === 'active' ? 'bg-green-500/20 text-green-400' : 'bg-gray-500/20 text-gray-400'}`}>
                        {u.status}
                      </span>
                    </td>
                    <td className={`px-5 py-3 text-sm ${darkMode ? 'text-gray-400' : 'text-gray-500'}`}>{u.lastLogin}</td>
                    <td className="px-5 py-3">
                      <div className="flex gap-1">
                        <button className={`p-1.5 rounded-lg ${darkMode ? 'hover:bg-white/10 text-gray-400' : 'hover:bg-gray-100 text-gray-500'}`}><Edit2 className="w-4 h-4" /></button>
                        <button onClick={() => deleteUser(u.id)} className="p-1.5 rounded-lg hover:bg-red-500/10 text-red-400"><Trash2 className="w-4 h-4" /></button>
                      </div>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </motion.div>
      )}

      {/* Activity Logs Tab */}
      {tab === 'activity' && (
        <motion.div initial={{ opacity: 0 }} animate={{ opacity: 1 }}>
          <div className={`rounded-2xl p-6 ${darkMode ? 'bg-white/[0.03] border border-white/[0.06]' : 'bg-white border border-gray-100'}`}>
            <div className="space-y-4">
              {activityLogs.map((log, i) => (
                <div key={log.id} className={`flex items-center gap-4 p-3 rounded-xl ${darkMode ? 'hover:bg-white/[0.03]' : 'hover:bg-gray-50'} transition-colors`}>
                  <div className="w-2 h-2 rounded-full bg-primary-500 flex-shrink-0" />
                  <div className="flex-1">
                    <p className={`text-sm ${darkMode ? 'text-gray-200' : 'text-gray-800'}`}>
                      <span className="font-medium">{log.user}</span> - {log.action}
                    </p>
                  </div>
                  <span className={`text-xs flex-shrink-0 ${darkMode ? 'text-gray-500' : 'text-gray-400'}`}>{log.time}</span>
                </div>
              ))}
            </div>
          </div>
        </motion.div>
      )}

      {/* Settings Tab */}
      {tab === 'settings' && (
        <motion.div initial={{ opacity: 0 }} animate={{ opacity: 1 }}>
          <div className={`rounded-2xl p-6 space-y-6 ${darkMode ? 'bg-white/[0.03] border border-white/[0.06]' : 'bg-white border border-gray-100'}`}>
            <h3 className={`text-lg font-semibold ${darkMode ? 'text-white' : 'text-gray-900'}`}>System Settings</h3>
            {[
              { label: 'School Name', value: 'Springfield Academy', type: 'text' },
              { label: 'Academic Year', value: '2024-2025', type: 'text' },
              { label: 'Minimum Attendance Threshold', value: '75', type: 'number' },
              { label: 'Risk Alert Threshold', value: '60', type: 'number' },
              { label: 'Email Notifications', value: true, type: 'toggle' },
            ].map(s => (
              <div key={s.label} className="flex items-center justify-between py-3 border-b last:border-0" style={{ borderColor: darkMode ? 'rgba(255,255,255,0.05)' : '#f3f4f6' }}>
                <label className={`text-sm font-medium ${darkMode ? 'text-gray-300' : 'text-gray-700'}`}>{s.label}</label>
                {s.type === 'toggle' ? (
                  <button className={`w-11 h-6 rounded-full transition-colors ${s.value ? 'bg-primary-500' : darkMode ? 'bg-white/10' : 'bg-gray-300'}`}>
                    <div className={`w-5 h-5 rounded-full bg-white shadow-sm transition-transform ${s.value ? 'translate-x-5' : 'translate-x-0.5'}`} />
                  </button>
                ) : (
                  <input type={s.type} defaultValue={s.value}
                    className={`px-3 py-2 rounded-xl text-sm border w-48 text-right ${darkMode ? 'bg-white/5 border-white/10 text-white' : 'bg-gray-50 border-gray-200 text-gray-900'}`} />
                )}
              </div>
            ))}
            <button onClick={() => toast.success('Settings saved!')}
              className="px-6 py-2.5 rounded-xl text-sm font-medium gradient-primary text-white hover:shadow-lg transition-all">
              Save Settings
            </button>
          </div>
        </motion.div>
      )}

      {/* Add User Modal */}
      {showAddUser && (
        <motion.div initial={{ opacity: 0 }} animate={{ opacity: 1 }}
          className="fixed inset-0 bg-black/60 backdrop-blur-sm z-50 flex items-center justify-center p-4" onClick={() => setShowAddUser(false)}>
          <motion.div initial={{ scale: 0.95 }} animate={{ scale: 1 }} onClick={e => e.stopPropagation()}
            className={`w-full max-w-md rounded-2xl ${darkMode ? 'bg-dark-800 border border-white/10' : 'bg-white'} p-6`}>
            <div className="flex items-center justify-between mb-6">
              <h2 className={`text-xl font-bold ${darkMode ? 'text-white' : 'text-gray-900'}`}>Add User</h2>
              <button onClick={() => setShowAddUser(false)}><X className="w-5 h-5" /></button>
            </div>
            <div className="space-y-4">
              {[
                { key: 'name', label: 'Full Name', type: 'text' },
                { key: 'email', label: 'Email', type: 'email' },
                { key: 'password', label: 'Password', type: 'password' },
              ].map(f => (
                <div key={f.key}>
                  <label className={`block text-sm font-medium mb-1.5 ${darkMode ? 'text-gray-300' : 'text-gray-700'}`}>{f.label}</label>
                  <input type={f.type} value={userForm[f.key]} onChange={e => setUserForm({ ...userForm, [f.key]: e.target.value })}
                    className={`w-full px-3 py-2.5 rounded-xl text-sm border ${darkMode ? 'bg-white/5 border-white/10 text-white' : 'bg-gray-50 border-gray-200 text-gray-900'}`} />
                </div>
              ))}
              <div>
                <label className={`block text-sm font-medium mb-1.5 ${darkMode ? 'text-gray-300' : 'text-gray-700'}`}>Role</label>
                <select value={userForm.role} onChange={e => setUserForm({ ...userForm, role: e.target.value })}
                  className={`w-full px-3 py-2.5 rounded-xl text-sm border ${darkMode ? 'bg-white/5 border-white/10 text-white' : 'bg-gray-50 border-gray-200 text-gray-700'}`}>
                  <option value="teacher">Teacher</option>
                  <option value="counselor">Counselor</option>
                  <option value="admin">Admin</option>
                </select>
              </div>
            </div>
            <div className="flex justify-end gap-3 mt-6">
              <button onClick={() => setShowAddUser(false)} className={`px-4 py-2.5 rounded-xl text-sm ${darkMode ? 'bg-white/5 text-gray-300' : 'bg-gray-100 text-gray-700'}`}>Cancel</button>
              <button onClick={handleAddUser} className="px-6 py-2.5 rounded-xl text-sm font-medium gradient-primary text-white">Create User</button>
            </div>
          </motion.div>
        </motion.div>
      )}
    </div>
  );
}
