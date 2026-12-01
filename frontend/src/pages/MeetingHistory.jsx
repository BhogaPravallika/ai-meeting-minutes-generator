import React, { useEffect, useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { Search, Download, Trash2, Eye, FileText, Calendar, Clock, Filter, ArrowUpDown } from 'lucide-react';
import api from '../services/api';
import Toast from '../components/Toast';

const MeetingHistory = () => {
  const [meetings, setMeetings] = useState([]);
  const [search, setSearch] = useState('');
  const [sortBy, setSortBy] = useState('newest');
  const [loading, setLoading] = useState(true);
  const [toast, setToast] = useState({ message: '', type: 'success' });
  const [selectedTranscript, setSelectedTranscript] = useState(null);

  const navigate = useNavigate();

  useEffect(() => {
    fetchMeetings();
  }, [search]);

  const fetchMeetings = async () => {
    setLoading(true);
    try {
      const res = await api.get(`/meetings?search=${encodeURIComponent(search)}`);
      setMeetings(res.data.meetings || []);
    } catch (err) {
      setToast({ message: 'Error loading meeting history', type: 'error' });
    } finally {
      setLoading(false);
    }
  };

  const handleDelete = async (id) => {
    if (!window.confirm('Are you sure you want to delete this meeting record?')) return;
    try {
      await api.delete(`/meetings/${id}`);
      setToast({ message: 'Meeting deleted successfully', type: 'success' });
      fetchMeetings();
    } catch (err) {
      setToast({ message: 'Failed to delete meeting', type: 'error' });
    }
  };

  const handleDownloadPDF = async (meetingId) => {
    try {
      const response = await api.get(`/pdf/download/${meetingId}`, {
        responseType: 'blob',
      });
      const url = URL.createObjectURL(new Blob([response.data], {
        type: response.headers['content-type'] || 'application/pdf',
      }));
      const link = document.createElement('a');
      link.href = url;
      link.download = `Meeting_Report_${meetingId}.pdf`;
      document.body.appendChild(link);
      link.click();
      link.remove();
      URL.revokeObjectURL(url);
      setToast({ message: 'Professional PDF downloaded successfully.', type: 'success' });
    } catch (err) {
      setToast({ message: 'Unable to download the PDF. Please try again.', type: 'error' });
    }
  };

  const sortedMeetings = [...meetings].sort((a, b) => {
    if (sortBy === 'newest') return new Date(b.created_at) - new Date(a.created_at);
    if (sortBy === 'oldest') return new Date(a.created_at) - new Date(b.created_at);
    if (sortBy === 'title') return a.title.localeCompare(b.title);
    return 0;
  });

  return (
    <div className="p-8 max-w-6xl mx-auto space-y-8">
      <Toast message={toast.message} type={toast.type} onClose={() => setToast({ message: '', type: 'success' })} />

      {/* Header */}
      <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4">
        <div>
          <h1 className="text-2xl font-extrabold text-slate-900 dark:text-white">Meeting History</h1>
          <p className="text-xs text-slate-500 dark:text-slate-400 mt-1">
            Search, filter, inspect transcripts, and export PDF reports
          </p>
        </div>
      </div>

      {/* Controls Bar */}
      <div className="glass-card p-4 rounded-2xl flex flex-col sm:flex-row items-center justify-between gap-4">
        {/* Search */}
        <div className="relative w-full sm:w-80">
          <Search className="w-4 h-4 text-slate-400 absolute left-3.5 top-3" />
          <input
            type="text"
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            placeholder="Search meeting title, agenda, summary..."
            className="w-full pl-10 pr-4 py-2 bg-slate-100 dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-xl text-xs text-slate-900 dark:text-white focus:outline-none focus:border-blue-500"
          />
        </div>

        {/* Sort */}
        <div className="flex items-center space-x-2 text-xs">
          <ArrowUpDown className="w-4 h-4 text-slate-400" />
          <span className="text-slate-500 font-semibold">Sort by:</span>
          <select
            value={sortBy}
            onChange={(e) => setSortBy(e.target.value)}
            className="px-3 py-1.5 bg-slate-100 dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-xl text-xs text-slate-900 dark:text-white focus:outline-none"
          >
            <option value="newest">Newest First</option>
            <option value="oldest">Oldest First</option>
            <option value="title">Title A-Z</option>
          </select>
        </div>
      </div>

      {/* Meetings Grid */}
      {loading ? (
        <div className="text-center py-12 text-slate-400">Loading meeting history...</div>
      ) : sortedMeetings.length === 0 ? (
        <div className="text-center py-12 text-slate-400">No meeting records found.</div>
      ) : (
        <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
          {sortedMeetings.map((m) => (
            <div key={m.id} className="glass-card p-6 rounded-2xl space-y-4 flex flex-col justify-between shadow-sm">
              <div className="space-y-3">
                <div className="flex items-start justify-between">
                  <h3 className="text-base font-bold text-slate-900 dark:text-white line-clamp-1">{m.title}</h3>
                  <span className="px-2.5 py-1 bg-blue-100 dark:bg-blue-900/40 text-blue-700 dark:text-blue-300 text-[11px] font-bold rounded-full shrink-0">
                    {m.validation_score}% Score
                  </span>
                </div>

                <div className="flex items-center space-x-4 text-xs text-slate-500">
                  <span className="flex items-center"><Calendar className="w-3.5 h-3.5 mr-1 text-blue-500" /> {m.date}</span>
                  <span className="flex items-center"><Clock className="w-3.5 h-3.5 mr-1 text-cyan-500" /> {m.duration}</span>
                </div>

                <p className="text-xs text-slate-600 dark:text-slate-300 line-clamp-3 bg-slate-50 dark:bg-slate-900/40 p-3 rounded-xl border border-slate-200 dark:border-slate-800">
                  {m.summary}
                </p>
              </div>

              {/* Action Buttons */}
              <div className="pt-4 border-t border-slate-200 dark:border-slate-800 flex items-center justify-between">
                <button
                  onClick={() => navigate(`/minutes?id=${m.id}`)}
                  className="px-3 py-1.5 bg-blue-600 text-white font-semibold text-xs rounded-lg hover:bg-blue-500 transition-colors flex items-center space-x-1"
                >
                  <Eye className="w-3.5 h-3.5" />
                  <span>View Minutes</span>
                </button>

                <div className="flex items-center space-x-2">
                  <button
                    type="button"
                    onClick={() => handleDownloadPDF(m.id)}
                    className="p-2 text-slate-500 hover:text-emerald-500 hover:bg-emerald-50 dark:hover:bg-emerald-900/20 rounded-lg transition-colors"
                    title="Download PDF"
                  >
                    <Download className="w-4 h-4" />
                  </button>

                  <button
                    onClick={() => handleDelete(m.id)}
                    className="p-2 text-slate-500 hover:text-rose-500 hover:bg-rose-50 dark:hover:bg-rose-900/20 rounded-lg transition-colors"
                    title="Delete Meeting"
                  >
                    <Trash2 className="w-4 h-4" />
                  </button>
                </div>
              </div>
            </div>
          ))}
        </div>
      )}
    </div>
  );
};

export default MeetingHistory;
