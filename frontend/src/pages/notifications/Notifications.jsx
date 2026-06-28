import { useState, useEffect } from 'react';
import { motion } from 'framer-motion';
import { Bell, AlertTriangle, CheckCircle, Info, Clock, Trash2, Check } from 'lucide-react';
import { useTheme } from '../../contexts/ThemeContext';
import api from '../../api/axios';
import { toast } from 'react-hot-toast';

export default function Notifications() {
  const { darkMode } = useTheme();
  const [notifications, setNotifications] = useState([]);
  const [filter, setFilter] = useState('all');

  useEffect(() => {
    fetchNotifications();
  }, []);

  const fetchNotifications = async () => {
    try {
      const res = await api.get('/notifications');
      setNotifications(res.data);
    } catch (err) {
      console.error(err);
      toast.error('Failed to load notifications');
    }
  };

  const typeIcon = (type) => {
    const icons = { danger: AlertTriangle, warning: AlertTriangle, success: CheckCircle, info: Info };
    const Icon = icons[type] || Info;
    const colors = { danger: 'text-red-400 bg-red-500/20', warning: 'text-yellow-400 bg-yellow-500/20', success: 'text-green-400 bg-green-500/20', info: 'text-blue-400 bg-blue-500/20' };
    return (
      <div className={`w-10 h-10 rounded-xl flex items-center justify-center ${colors[type]}`}>
        <Icon className="w-5 h-5" />
      </div>
    );
  };

  const markRead = async (id) => {
    try {
      await api.post(`/notifications/${id}/read`);
      setNotifications(notifications.map(n => n.id === id ? { ...n, is_read: true } : n));
    } catch (err) {
      toast.error('Failed to mark read');
    }
  };

  const markAllRead = async () => {
    try {
      await api.post('/notifications/read-all');
      setNotifications(notifications.map(n => ({ ...n, is_read: true })));
      toast.success('All marked as read');
    } catch (err) {
      toast.error('Failed to mark all read');
    }
  };

  const deleteNotification = (id) => setNotifications(notifications.filter(n => n.id !== id));

  const filtered = filter === 'all' ? notifications : filter === 'unread' ? notifications.filter(n => !n.is_read) : notifications.filter(n => n.type === filter);

  return (
    <div className="space-y-6">
      <div className="flex flex-col md:flex-row md:items-center md:justify-between gap-4">
        <div>
          <h1 className={`text-2xl font-bold ${darkMode ? 'text-white' : 'text-gray-900'}`}>Notifications</h1>
          <p className={`text-sm mt-1 ${darkMode ? 'text-gray-400' : 'text-gray-500'}`}>{notifications.filter(n => !n.is_read).length} unread notifications</p>
        </div>
        <button onClick={markAllRead}
          className={`flex items-center gap-2 px-4 py-2.5 rounded-xl text-sm font-medium ${darkMode ? 'bg-white/5 text-gray-300 hover:bg-white/10' : 'bg-gray-100 text-gray-700 hover:bg-gray-200'} transition-all`}>
          <Check className="w-4 h-4" /> Mark All Read
        </button>
      </div>

      {/* Filters */}
      <div className="flex gap-2 flex-wrap">
        {['all', 'unread', 'danger', 'warning', 'info', 'success'].map(f => (
          <button key={f} onClick={() => setFilter(f)}
            className={`px-3 py-1.5 rounded-lg text-xs font-medium transition-all capitalize
              ${filter === f ? 'gradient-primary text-white' : darkMode ? 'bg-white/5 text-gray-400 hover:bg-white/10' : 'bg-gray-100 text-gray-600 hover:bg-gray-200'}`}>
            {f}
          </button>
        ))}
      </div>

      {/* List */}
      <div className="space-y-3">
        {filtered.map((n, i) => (
          <motion.div key={n.id} initial={{ opacity: 0, y: 10 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: i * 0.05 }}
            className={`flex items-start gap-4 p-4 rounded-2xl transition-all
              ${n.is_read
                ? darkMode ? 'bg-white/[0.02] border border-white/[0.04]' : 'bg-white border border-gray-100'
                : darkMode ? 'bg-white/[0.05] border border-primary-500/20' : 'bg-blue-50/50 border border-blue-100'
              }`}>
            {typeIcon(n.type)}
            <div className="flex-1 min-w-0">
              <div className="flex items-start justify-between gap-2">
                <div>
                  <h3 className={`text-sm font-semibold ${darkMode ? 'text-white' : 'text-gray-900'}`}>{n.title}</h3>
                  <p className={`text-sm mt-0.5 ${darkMode ? 'text-gray-400' : 'text-gray-500'}`}>{n.message}</p>
                </div>
                <div className="flex items-center gap-1 flex-shrink-0">
                  {!n.is_read && (
                    <button onClick={() => markRead(n.id)} className="p-1.5 rounded-lg hover:bg-primary-500/10 text-primary-400 transition-colors" title="Mark read">
                      <Check className="w-4 h-4" />
                    </button>
                  )}
                  <button onClick={() => deleteNotification(n.id)} className="p-1.5 rounded-lg hover:bg-red-500/10 text-red-400 transition-colors" title="Delete">
                    <Trash2 className="w-4 h-4" />
                  </button>
                </div>
              </div>
              <div className="flex items-center gap-2 mt-2">
                <Clock className={`w-3 h-3 ${darkMode ? 'text-gray-600' : 'text-gray-400'}`} />
                <span className={`text-xs ${darkMode ? 'text-gray-600' : 'text-gray-400'}`}>{new Date(n.created_at).toLocaleString()}</span>
                {!n.is_read && <span className="w-2 h-2 rounded-full bg-primary-500"></span>}
              </div>
            </div>
          </motion.div>
        ))}
        {filtered.length === 0 && (
          <div className={`text-center py-12 ${darkMode ? 'text-gray-500' : 'text-gray-400'}`}>
            <Bell className="w-12 h-12 mx-auto mb-3 opacity-30" />
            <p>No notifications found</p>
          </div>
        )}
      </div>
    </div>
  );
}
