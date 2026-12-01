import React, { useEffect, useState } from 'react';
import { CheckSquare, Clock, AlertCircle, CheckCircle2, User, Calendar, Filter } from 'lucide-react';
import api from '../services/api';
import Toast from '../components/Toast';

const ActionTracker = () => {
  const [items, setItems] = useState([]);
  const [stats, setStats] = useState({ total: 0, pending: 0, in_progress: 0, completed: 0, overdue: 0 });
  const [filterStatus, setFilterStatus] = useState('All');
  const [loading, setLoading] = useState(true);
  const [toast, setToast] = useState({ message: '', type: 'success' });

  useEffect(() => {
    fetchActions();
  }, [filterStatus]);

  const fetchActions = async () => {
    setLoading(true);
    try {
      const url = filterStatus === 'All' ? '/actions' : `/actions?status=${encodeURIComponent(filterStatus)}`;
      const res = await api.get(url);
      setItems(res.data.action_items || []);
      setStats(res.data.stats || {});
    } catch (err) {
      setToast({ message: 'Error loading action items', type: 'error' });
    } finally {
      setLoading(false);
    }
  };

  const handleStatusChange = async (itemId, newStatus) => {
    try {
      const res = await api.put(`/actions/${itemId}/status`, { status: newStatus });
      setToast({ message: `Task status updated to ${newStatus}`, type: 'success' });
      fetchActions();
    } catch (err) {
      setToast({ message: 'Failed to update task status', type: 'error' });
    }
  };

  const statusBadges = {
    'Pending': 'bg-amber-100 text-amber-700 dark:bg-amber-900/40 dark:text-amber-300',
    'In Progress': 'bg-blue-100 text-blue-700 dark:bg-blue-900/40 dark:text-blue-300',
    'Completed': 'bg-emerald-100 text-emerald-700 dark:bg-emerald-900/40 dark:text-emerald-300',
    'Overdue': 'bg-rose-100 text-rose-700 dark:bg-rose-900/40 dark:text-rose-300',
  };

  return (
    <div className="p-8 max-w-6xl mx-auto space-y-8">
      <Toast message={toast.message} type={toast.type} onClose={() => setToast({ message: '', type: 'success' })} />

      {/* Header Banner */}
      <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4">
        <div>
          <h1 className="text-2xl font-extrabold text-slate-900 dark:text-white">AI Action Tracker</h1>
          <p className="text-sm text-slate-500 dark:text-slate-400 mt-1">
            Automatically extracted meeting action items & task management
          </p>
        </div>
      </div>

      {/* Stats KPI */}
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-5">
        <div className="glass-card p-5 rounded-2xl flex items-center justify-between">
          <div>
            <p className="text-xs font-semibold text-slate-500 uppercase">Total Tasks</p>
            <h3 className="text-2xl font-extrabold text-slate-900 dark:text-white mt-1">{stats.total}</h3>
          </div>
          <CheckSquare className="w-8 h-8 text-blue-500" />
        </div>

        <div className="glass-card p-5 rounded-2xl flex items-center justify-between">
          <div>
            <p className="text-xs font-semibold text-slate-500 uppercase">Pending</p>
            <h3 className="text-2xl font-extrabold text-amber-600 dark:text-amber-400 mt-1">{stats.pending}</h3>
          </div>
          <Clock className="w-8 h-8 text-amber-500" />
        </div>

        <div className="glass-card p-5 rounded-2xl flex items-center justify-between">
          <div>
            <p className="text-xs font-semibold text-slate-500 uppercase">In Progress</p>
            <h3 className="text-2xl font-extrabold text-blue-600 dark:text-blue-400 mt-1">{stats.in_progress}</h3>
          </div>
          <Clock className="w-8 h-8 text-blue-500" />
        </div>

        <div className="glass-card p-5 rounded-2xl flex items-center justify-between">
          <div>
            <p className="text-xs font-semibold text-slate-500 uppercase">Completed</p>
            <h3 className="text-2xl font-extrabold text-emerald-600 dark:text-emerald-400 mt-1">{stats.completed}</h3>
          </div>
          <CheckCircle2 className="w-8 h-8 text-emerald-500" />
        </div>
      </div>

      {/* Filter Tabs */}
      <div className="glass-card p-6 rounded-2xl space-y-6">
        <div className="flex items-center space-x-2 overflow-x-auto pb-2 border-b border-slate-200 dark:border-slate-800">
          <Filter className="w-4 h-4 text-slate-400 shrink-0 mr-2" />
          {['All', 'Pending', 'In Progress', 'Completed', 'Overdue'].map((st) => (
            <button
              key={st}
              onClick={() => setFilterStatus(st)}
              className={`px-4 py-2 text-xs font-bold rounded-xl transition-all whitespace-nowrap ${
                filterStatus === st
                  ? 'bg-blue-600 text-white shadow-md shadow-blue-600/30'
                  : 'bg-slate-100 dark:bg-slate-800 text-slate-600 dark:text-slate-400 hover:bg-slate-200 dark:hover:bg-slate-700'
              }`}
            >
              {st}
            </button>
          ))}
        </div>

        {/* Task List Table */}
        {loading ? (
          <div className="text-center py-12 text-slate-400">Loading tasks...</div>
        ) : items.length === 0 ? (
          <div className="text-center py-12 text-slate-400">No action items found for this filter status.</div>
        ) : (
          <div className="overflow-x-auto">
            <table className="w-full text-left text-sm">
              <thead className="bg-slate-100 dark:bg-slate-800/80 text-slate-600 dark:text-slate-400 text-xs font-semibold uppercase">
                <tr>
                  <th className="p-3.5 rounded-l-lg">Task Description</th>
                  <th className="p-3.5">Responsible Person</th>
                  <th className="p-3.5">Deadline</th>
                  <th className="p-3.5">Priority</th>
                  <th className="p-3.5">Source Meeting</th>
                  <th className="p-3.5 text-right rounded-r-lg">Update Status</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-200 dark:divide-slate-800">
                {items.map((item) => (
                  <tr key={item.id} className="hover:bg-slate-50 dark:hover:bg-slate-800/40">
                    <td className="p-3.5 font-semibold text-slate-900 dark:text-white max-w-xs truncate">
                      {item.task_name}
                    </td>
                    <td className="p-3.5 text-slate-600 dark:text-slate-300">
                      <div className="flex items-center space-x-1.5">
                        <User className="w-3.5 h-3.5 text-blue-500" />
                        <span>{item.responsible_person}</span>
                      </div>
                    </td>
                    <td className="p-3.5 font-mono text-xs text-slate-500">
                      <div className="flex items-center space-x-1.5">
                        <Calendar className="w-3.5 h-3.5 text-cyan-500" />
                        <span className={item.deadline === 'Missing' ? 'text-rose-500 font-bold' : ''}>
                          {item.deadline}
                        </span>
                      </div>
                    </td>
                    <td className="p-3.5">
                      <span className={`px-2.5 py-1 text-xs font-bold rounded-full ${
                        item.priority === 'High' ? 'bg-rose-100 text-rose-700 dark:bg-rose-900/40 dark:text-rose-300' : 'bg-amber-100 text-amber-700 dark:bg-amber-900/40 dark:text-amber-300'
                      }`}>
                        {item.priority}
                      </span>
                    </td>
                    <td className="p-3.5 text-xs text-slate-500 truncate max-w-[150px]">
                      {item.meeting_title}
                    </td>
                    <td className="p-3.5 text-right">
                      <select
                        value={item.status}
                        onChange={(e) => handleStatusChange(item.id, e.target.value)}
                        className={`px-3 py-1.5 rounded-lg text-xs font-bold border-0 focus:ring-2 focus:ring-blue-500 cursor-pointer ${statusBadges[item.status]}`}
                      >
                        <option value="Pending">Pending</option>
                        <option value="In Progress">In Progress</option>
                        <option value="Completed">Completed</option>
                        <option value="Overdue">Overdue</option>
                      </select>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}
      </div>
    </div>
  );
};

export default ActionTracker;
