import React, { useEffect, useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { 
  FileText, Calendar, CheckSquare, Clock, AlertTriangle, Zap, Plus, Download, ArrowUpRight
} from 'lucide-react';
import { 
  Chart as ChartJS, CategoryScale, LinearScale, BarElement, Title, Tooltip, Legend, ArcElement, PointElement, LineElement 
} from 'chart.js';
import { Bar, Doughnut, Line } from 'react-chartjs-2';
import api from '../services/api';

ChartJS.register(
  CategoryScale, LinearScale, BarElement, Title, Tooltip, Legend, ArcElement, PointElement, LineElement
);

const Dashboard = () => {
  const [meetings, setMeetings] = useState([]);
  const [actionStats, setActionStats] = useState({ total: 0, pending: 0, in_progress: 0, completed: 0, overdue: 0 });
  const [validationStats, setValidationStats] = useState({ average_score: 100, total_alerts: 0 });
  const [decisionStats, setDecisionStats] = useState({ total_decisions: 0, high_risk_count: 0, medium_risk_count: 0, low_risk_count: 0 });
  const [loading, setLoading] = useState(true);

  const navigate = useNavigate();

  useEffect(() => {
    fetchDashboardData();
  }, []);

  const fetchDashboardData = async () => {
    setLoading(true);
    try {
      const [mRes, aRes, vRes, dRes] = await Promise.all([
        api.get('/meetings'),
        api.get('/actions'),
        api.get('/validation/stats'),
        api.get('/decision-impact/stats')
      ]);

      setMeetings(mRes.data.meetings || []);
      setActionStats(aRes.data.stats || {});
      setValidationStats(vRes.data || {});
      setDecisionStats(dRes.data || {});
    } catch (err) {
      console.error('Error loading dashboard data:', err);
    } finally {
      setLoading(false);
    }
  };

  const todayStr = new Date().toISOString().split('T')[0];
  const todaysMeetingsCount = meetings.filter(m => m.date === todayStr).length;

  // Chart Data Configurations
  const taskCompletionData = {
    labels: ['Completed', 'In Progress', 'Pending', 'Overdue'],
    datasets: [
      {
        data: [
          actionStats.completed || 0,
          actionStats.in_progress || 0,
          actionStats.pending || 0,
          actionStats.overdue || 0
        ],
        backgroundColor: ['#10b981', '#3b82f6', '#f59e0b', '#ef4444'],
        borderWidth: 0,
      },
    ],
  };

  const decisionRiskData = {
    labels: ['High Risk', 'Medium Risk', 'Low Risk'],
    datasets: [
      {
        data: [
          decisionStats.high_risk_count || 0,
          decisionStats.medium_risk_count || 0,
          decisionStats.low_risk_count || 0
        ],
        backgroundColor: ['#ef4444', '#f59e0b', '#10b981'],
        borderWidth: 0,
      },
    ],
  };

  const meetingMonthlyData = {
    labels: ['May', 'Jun', 'Jul', 'Aug'],
    datasets: [
      {
        label: 'Meetings Processed',
        data: [3, 5, 8, meetings.length],
        backgroundColor: '#2563eb',
        borderRadius: 8,
      },
    ],
  };

  const pendingVsCompletedData = {
    labels: ['Week 1', 'Week 2', 'Week 3', 'Current Week'],
    datasets: [
      {
        label: 'Completed Tasks',
        data: [2, 4, 7, actionStats.completed || 3],
        borderColor: '#10b981',
        backgroundColor: '#10b98120',
        tension: 0.4,
        fill: true,
      },
      {
        label: 'Pending Tasks',
        data: [5, 6, 4, actionStats.pending || 2],
        borderColor: '#f59e0b',
        backgroundColor: '#f59e0b20',
        tension: 0.4,
        fill: true,
      },
    ],
  };

  if (loading) {
    return (
      <div className="p-8 flex items-center justify-center min-h-[60vh]">
        <div className="w-10 h-10 border-4 border-blue-600 border-t-transparent rounded-full animate-spin"></div>
      </div>
    );
  }

  return (
    <div className="p-8 space-y-8">
      {/* Header Banner */}
      <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4 bg-gradient-to-r from-blue-900 via-slate-900 to-indigo-950 p-6 rounded-2xl text-white shadow-xl">
        <div>
          <h1 className="text-2xl font-extrabold tracking-tight">Executive AI Dashboard</h1>
          <p className="text-sm text-blue-200 mt-1">Real-time Speech-to-Text, Decision Analytics, and Action Intelligence</p>
        </div>
        <button
          onClick={() => navigate('/upload')}
          className="inline-flex items-center space-x-2 px-5 py-3 bg-blue-600 hover:bg-blue-500 text-white font-semibold rounded-xl shadow-lg shadow-blue-600/30 transition-all duration-200 self-start sm:self-auto"
        >
          <Plus className="w-5 h-5" />
          <span>Upload New Meeting</span>
        </button>
      </div>

      {/* 8 DASHBOARD CARDS */}
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-5">
        {/* 1. Total Meetings */}
        <div className="glass-card p-5 rounded-2xl flex items-center justify-between shadow-sm">
          <div>
            <p className="text-xs font-semibold text-slate-500 dark:text-slate-400 uppercase tracking-wider">Total Meetings</p>
            <h3 className="text-2xl font-extrabold text-slate-900 dark:text-white mt-1">{meetings.length}</h3>
          </div>
          <div className="w-12 h-12 rounded-xl bg-blue-500/10 text-blue-600 dark:text-blue-400 flex items-center justify-center">
            <FileText className="w-6 h-6" />
          </div>
        </div>

        {/* 2. Today's Meetings */}
        <div className="glass-card p-5 rounded-2xl flex items-center justify-between shadow-sm">
          <div>
            <p className="text-xs font-semibold text-slate-500 dark:text-slate-400 uppercase tracking-wider">Today's Meetings</p>
            <h3 className="text-2xl font-extrabold text-slate-900 dark:text-white mt-1">{todaysMeetingsCount}</h3>
          </div>
          <div className="w-12 h-12 rounded-xl bg-cyan-500/10 text-cyan-600 dark:text-cyan-400 flex items-center justify-center">
            <Calendar className="w-6 h-6" />
          </div>
        </div>

        {/* 3. Total Action Items */}
        <div className="glass-card p-5 rounded-2xl flex items-center justify-between shadow-sm">
          <div>
            <p className="text-xs font-semibold text-slate-500 dark:text-slate-400 uppercase tracking-wider">Total Action Items</p>
            <h3 className="text-2xl font-extrabold text-slate-900 dark:text-white mt-1">{actionStats.total}</h3>
          </div>
          <div className="w-12 h-12 rounded-xl bg-indigo-500/10 text-indigo-600 dark:text-indigo-400 flex items-center justify-center">
            <CheckSquare className="w-6 h-6" />
          </div>
        </div>

        {/* 4. Completed Tasks */}
        <div className="glass-card p-5 rounded-2xl flex items-center justify-between shadow-sm">
          <div>
            <p className="text-xs font-semibold text-slate-500 dark:text-slate-400 uppercase tracking-wider">Completed Tasks</p>
            <h3 className="text-2xl font-extrabold text-emerald-600 dark:text-emerald-400 mt-1">{actionStats.completed}</h3>
          </div>
          <div className="w-12 h-12 rounded-xl bg-emerald-500/10 text-emerald-600 dark:text-emerald-400 flex items-center justify-center">
            <CheckSquare className="w-6 h-6" />
          </div>
        </div>

        {/* 5. Pending Tasks */}
        <div className="glass-card p-5 rounded-2xl flex items-center justify-between shadow-sm">
          <div>
            <p className="text-xs font-semibold text-slate-500 dark:text-slate-400 uppercase tracking-wider">Pending Tasks</p>
            <h3 className="text-2xl font-extrabold text-amber-600 dark:text-amber-400 mt-1">{actionStats.pending + actionStats.in_progress}</h3>
          </div>
          <div className="w-12 h-12 rounded-xl bg-amber-500/10 text-amber-600 dark:text-amber-400 flex items-center justify-center">
            <Clock className="w-6 h-6" />
          </div>
        </div>

        {/* 6. Missing Info Alerts */}
        <div className="glass-card p-5 rounded-2xl flex items-center justify-between shadow-sm">
          <div>
            <p className="text-xs font-semibold text-slate-500 dark:text-slate-400 uppercase tracking-wider">Missing Info Alerts</p>
            <h3 className="text-2xl font-extrabold text-rose-600 dark:text-rose-400 mt-1">{validationStats.total_alerts}</h3>
          </div>
          <div className="w-12 h-12 rounded-xl bg-rose-500/10 text-rose-600 dark:text-rose-400 flex items-center justify-center">
            <AlertTriangle className="w-6 h-6" />
          </div>
        </div>

        {/* 7. Decision Impact Alerts */}
        <div className="glass-card p-5 rounded-2xl flex items-center justify-between shadow-sm">
          <div>
            <p className="text-xs font-semibold text-slate-500 dark:text-slate-400 uppercase tracking-wider">High Risk Decisions</p>
            <h3 className="text-2xl font-extrabold text-rose-600 dark:text-rose-400 mt-1">{decisionStats.high_risk_count}</h3>
          </div>
          <div className="w-12 h-12 rounded-xl bg-purple-500/10 text-purple-600 dark:text-purple-400 flex items-center justify-center">
            <Zap className="w-6 h-6" />
          </div>
        </div>

        {/* 8. Validation Score */}
        <div className="glass-card p-5 rounded-2xl flex items-center justify-between shadow-sm">
          <div>
            <p className="text-xs font-semibold text-slate-500 dark:text-slate-400 uppercase tracking-wider">Avg Quality Score</p>
            <h3 className="text-2xl font-extrabold text-blue-600 dark:text-blue-400 mt-1">{validationStats.average_score}%</h3>
          </div>
          <div className="w-12 h-12 rounded-xl bg-blue-500/10 text-blue-600 dark:text-blue-400 flex items-center justify-center font-bold text-sm">
            AI
          </div>
        </div>
      </div>

      {/* CHARTS SECTION */}
      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        {/* Chart 1: Task Completion */}
        <div className="glass-card p-6 rounded-2xl shadow-sm">
          <h3 className="text-sm font-bold text-slate-900 dark:text-white mb-4">Task Completion Breakdown</h3>
          <div className="h-56 flex items-center justify-center">
            <Doughnut data={taskCompletionData} options={{ maintainAspectRatio: false }} />
          </div>
        </div>

        {/* Chart 2: Meeting Statistics */}
        <div className="glass-card p-6 rounded-2xl shadow-sm">
          <h3 className="text-sm font-bold text-slate-900 dark:text-white mb-4">Meeting Volume Statistics</h3>
          <div className="h-56">
            <Bar data={meetingMonthlyData} options={{ maintainAspectRatio: false }} />
          </div>
        </div>

        {/* Chart 3: Decision Impact Risk Analytics */}
        <div className="glass-card p-6 rounded-2xl shadow-sm">
          <h3 className="text-sm font-bold text-slate-900 dark:text-white mb-4">Decision Risk Analytics</h3>
          <div className="h-56 flex items-center justify-center">
            <Doughnut data={decisionRiskData} options={{ maintainAspectRatio: false }} />
          </div>
        </div>
      </div>

      {/* RECENT MEETINGS TABLE */}
      <div className="glass-card rounded-2xl p-6 shadow-sm">
        <div className="flex items-center justify-between mb-6">
          <div>
            <h3 className="text-base font-bold text-slate-900 dark:text-white">Recent Meetings</h3>
            <p className="text-xs text-slate-500 dark:text-slate-400">Latest processed meeting minutes and AI records</p>
          </div>
          <button
            onClick={() => navigate('/history')}
            className="text-xs font-semibold text-blue-600 dark:text-blue-400 hover:underline flex items-center"
          >
            <span>View All</span>
            <ArrowUpRight className="w-4 h-4 ml-0.5" />
          </button>
        </div>

        {meetings.length === 0 ? (
          <div className="text-center py-10 text-slate-400 text-sm">
            No meetings found. Click "Upload New Meeting" to process your first recording!
          </div>
        ) : (
          <div className="overflow-x-auto">
            <table className="w-full text-left text-sm">
              <thead className="bg-slate-100 dark:bg-slate-800/60 text-slate-600 dark:text-slate-400 text-xs font-semibold uppercase">
                <tr>
                  <th className="p-3.5 rounded-l-lg">Meeting Title</th>
                  <th className="p-3.5">Date</th>
                  <th className="p-3.5">Duration</th>
                  <th className="p-3.5">Action Items</th>
                  <th className="p-3.5">Quality Score</th>
                  <th className="p-3.5 text-right rounded-r-lg">Action</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-200 dark:divide-slate-800">
                {meetings.slice(0, 5).map((m) => (
                  <tr key={m.id} className="hover:bg-slate-50 dark:hover:bg-slate-800/40 transition-colors">
                    <td className="p-3.5 font-semibold text-slate-900 dark:text-white">
                      {m.title}
                    </td>
                    <td className="p-3.5 text-slate-500 dark:text-slate-400">{m.date}</td>
                    <td className="p-3.5 text-slate-500 dark:text-slate-400">{m.duration}</td>
                    <td className="p-3.5">
                      <span className="px-2.5 py-1 bg-blue-100 dark:bg-blue-900/40 text-blue-700 dark:text-blue-300 font-semibold text-xs rounded-full">
                        {m.action_items_count} Tasks
                      </span>
                    </td>
                    <td className="p-3.5">
                      <span className={`px-2.5 py-1 font-semibold text-xs rounded-full ${
                        m.validation_score >= 80 
                          ? 'bg-emerald-100 text-emerald-700 dark:bg-emerald-900/40 dark:text-emerald-300'
                          : 'bg-amber-100 text-amber-700 dark:bg-amber-900/40 dark:text-amber-300'
                      }`}>
                        {m.validation_score}%
                      </span>
                    </td>
                    <td className="p-3.5 text-right">
                      <button
                        onClick={() => navigate(`/minutes?id=${m.id}`)}
                        className="px-3 py-1.5 bg-blue-600 text-white font-medium text-xs rounded-lg hover:bg-blue-500 transition-colors"
                      >
                        View Minutes
                      </button>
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

export default Dashboard;
