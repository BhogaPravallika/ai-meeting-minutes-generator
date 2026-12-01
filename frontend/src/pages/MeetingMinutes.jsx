import React, { useEffect, useState } from 'react';
import { useSearchParams, useNavigate } from 'react-router-dom';
import { 
  Download, Calendar, Clock, Users, FileText, CheckCircle2, AlertTriangle, Zap, MessageSquare, ArrowLeft
} from 'lucide-react';
import api from '../services/api';
import Toast from '../components/Toast';

const MeetingMinutes = () => {
  const [searchParams] = useSearchParams();
  const meetingId = searchParams.get('id');
  const [meeting, setMeeting] = useState(null);
  const [loading, setLoading] = useState(true);
  const [toast, setToast] = useState({ message: '', type: 'success' });

  const navigate = useNavigate();

  useEffect(() => {
    if (meetingId) {
      fetchMeetingDetail(meetingId);
    } else {
      fetchLatestMeeting();
    }
  }, [meetingId]);

  const fetchMeetingDetail = async (id) => {
    setLoading(true);
    try {
      const res = await api.get(`/meetings/${id}`);
      setMeeting(res.data.meeting);
    } catch (err) {
      setToast({ message: 'Error loading meeting details', type: 'error' });
    } finally {
      setLoading(false);
    }
  };

  const fetchLatestMeeting = async () => {
    setLoading(true);
    try {
      const res = await api.get('/meetings');
      if (res.data.meetings && res.data.meetings.length > 0) {
        fetchMeetingDetail(res.data.meetings[0].id);
      } else {
        setLoading(false);
      }
    } catch (err) {
      setLoading(false);
    }
  };

  const handleDownloadPDF = async () => {
    if (!meeting) return;

    try {
      const response = await api.get(`/pdf/download/${meeting.id}`, {
        responseType: 'blob',
      });
      const url = URL.createObjectURL(new Blob([response.data], {
        type: response.headers['content-type'] || 'application/pdf',
      }));
      const link = document.createElement('a');
      link.href = url;
      link.download = `Meeting_Report_${meeting.id}.pdf`;
      document.body.appendChild(link);
      link.click();
      link.remove();
      URL.revokeObjectURL(url);
      setToast({ message: 'Professional PDF downloaded successfully.', type: 'success' });
    } catch (err) {
      setToast({
        message: err.response?.status === 404
          ? 'The meeting report could not be found.'
          : 'Unable to download the PDF. Please try again.',
        type: 'error',
      });
    }
  };

  if (loading) {
    return (
      <div className="p-8 flex items-center justify-center min-h-[60vh]">
        <div className="w-10 h-10 border-4 border-blue-600 border-t-transparent rounded-full animate-spin"></div>
      </div>
    );
  }

  if (!meeting) {
    return (
      <div className="p-8 text-center space-y-4">
        <h2 className="text-xl font-bold text-slate-800 dark:text-white">No Meeting Minutes Selected</h2>
        <p className="text-sm text-slate-500">Please upload a meeting recording first or select one from history.</p>
        <button
          onClick={() => navigate('/upload')}
          className="px-5 py-2.5 bg-blue-600 text-white font-semibold text-sm rounded-xl"
        >
          Upload Meeting Audio
        </button>
      </div>
    );
  }

  return (
    <div className="p-8 max-w-5xl mx-auto space-y-8">
      <Toast message={toast.message} type={toast.type} onClose={() => setToast({ message: '', type: 'success' })} />

      {/* Top Controls */}
      <div className="flex items-center justify-between">
        <button
          onClick={() => navigate('/history')}
          className="inline-flex items-center space-x-1.5 text-xs font-semibold text-slate-500 hover:text-slate-700 dark:text-slate-400 dark:hover:text-white"
        >
          <ArrowLeft className="w-4 h-4" />
          <span>Back to Meeting History</span>
        </button>

        <button
          onClick={handleDownloadPDF}
          className="inline-flex items-center space-x-2 px-5 py-2.5 bg-emerald-600 hover:bg-emerald-500 text-white font-semibold text-sm rounded-xl shadow-lg shadow-emerald-600/30 transition-all"
        >
          <Download className="w-4 h-4" />
          <span>Download Professional PDF</span>
        </button>
      </div>

      {/* Main Minutes Card */}
      <div className="glass-card p-8 rounded-2xl space-y-8 shadow-sm">
        {/* Title & Metadata */}
        <div className="border-b border-slate-200 dark:border-slate-800 pb-6 space-y-4">
          <div className="flex items-center justify-between">
            <h1 className="text-2xl font-extrabold text-slate-900 dark:text-white">{meeting.title}</h1>
            <span className="px-3 py-1 bg-blue-100 dark:bg-blue-900/40 text-blue-700 dark:text-blue-300 font-bold text-xs rounded-full">
              Quality Score: {meeting.validation_score}%
            </span>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-3 gap-4 text-xs text-slate-500 dark:text-slate-400">
            <div className="flex items-center space-x-2">
              <Calendar className="w-4 h-4 text-blue-500" />
              <span>Date: <strong>{meeting.date}</strong></span>
            </div>
            <div className="flex items-center space-x-2">
              <Clock className="w-4 h-4 text-cyan-500" />
              <span>Duration: <strong>{meeting.duration}</strong></span>
            </div>
            <div className="flex items-center space-x-2">
              <Users className="w-4 h-4 text-indigo-500" />
              <span>Participants: <strong>{Array.isArray(meeting.participants) ? meeting.participants.join(', ') : meeting.participants}</strong></span>
            </div>
          </div>
        </div>

        {/* Agenda */}
        <div className="space-y-2">
          <h3 className="text-sm font-bold text-slate-900 dark:text-white uppercase tracking-wider text-blue-600 dark:text-blue-400">
            Meeting Agenda
          </h3>
          <p className="text-sm text-slate-700 dark:text-slate-300 leading-relaxed bg-slate-50 dark:bg-slate-900/60 p-4 rounded-xl border border-slate-200 dark:border-slate-800">
            {meeting.agenda}
          </p>
        </div>

        {/* Executive Summary */}
        <div className="space-y-2">
          <h3 className="text-sm font-bold text-slate-900 dark:text-white uppercase tracking-wider text-blue-600 dark:text-blue-400">
            Executive Summary
          </h3>
          <p className="text-sm text-slate-700 dark:text-slate-300 leading-relaxed bg-slate-50 dark:bg-slate-900/60 p-4 rounded-xl border border-slate-200 dark:border-slate-800">
            {meeting.summary}
          </p>
        </div>

        {/* Key Discussion Points & Decisions */}
        <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
          <div className="space-y-3">
            <h3 className="text-sm font-bold text-slate-900 dark:text-white uppercase tracking-wider text-blue-600 dark:text-blue-400">
              Key Discussion Points
            </h3>
            <ul className="space-y-2">
              {meeting.key_discussion_points.map((pt, idx) => (
                <li key={idx} className="text-xs text-slate-700 dark:text-slate-300 flex items-start space-x-2">
                  <span className="text-blue-500 font-bold">•</span>
                  <span>{pt}</span>
                </li>
              ))}
            </ul>
          </div>

          <div className="space-y-3">
            <h3 className="text-sm font-bold text-slate-900 dark:text-white uppercase tracking-wider text-emerald-600 dark:text-emerald-400">
              Decisions Taken
            </h3>
            <ul className="space-y-2">
              {meeting.decisions_taken.map((dec, idx) => (
                <li key={idx} className="text-xs text-slate-700 dark:text-slate-300 flex items-start space-x-2">
                  <CheckCircle2 className="w-4 h-4 text-emerald-500 shrink-0 mt-0.5" />
                  <span>{dec}</span>
                </li>
              ))}
            </ul>
          </div>
        </div>

        {/* Action Items Table */}
        <div className="space-y-3 pt-4 border-t border-slate-200 dark:border-slate-800">
          <h3 className="text-sm font-bold text-slate-900 dark:text-white uppercase tracking-wider text-blue-600 dark:text-blue-400">
            Action Items & Task Responsibilities
          </h3>

          <div className="overflow-x-auto">
            <table className="w-full text-left text-xs">
              <thead className="bg-slate-100 dark:bg-slate-800/80 text-slate-600 dark:text-slate-400 font-semibold uppercase">
                <tr>
                  <th className="p-3 rounded-l-lg">Task Name</th>
                  <th className="p-3">Assignee</th>
                  <th className="p-3">Deadline</th>
                  <th className="p-3">Priority</th>
                  <th className="p-3 rounded-r-lg">Status</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-200 dark:divide-slate-800">
                {meeting.action_items && meeting.action_items.map((item) => (
                  <tr key={item.id}>
                    <td className="p-3 font-semibold text-slate-900 dark:text-white">{item.task_name}</td>
                    <td className="p-3 text-slate-600 dark:text-slate-400">{item.responsible_person}</td>
                    <td className="p-3 text-slate-600 dark:text-slate-400 font-mono">{item.deadline}</td>
                    <td className="p-3">
                      <span className={`px-2 py-0.5 rounded font-bold text-[10px] ${
                        item.priority === 'High' ? 'bg-rose-100 text-rose-700 dark:bg-rose-900/40 dark:text-rose-300' : 'bg-amber-100 text-amber-700 dark:bg-amber-900/40 dark:text-amber-300'
                      }`}>
                        {item.priority}
                      </span>
                    </td>
                    <td className="p-3 font-medium">{item.status}</td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>

        {/* Risks & Next Meeting */}
        <div className="grid grid-cols-1 sm:grid-cols-2 gap-6 pt-4 border-t border-slate-200 dark:border-slate-800">
          <div>
            <h4 className="text-xs font-bold text-slate-500 uppercase tracking-wider mb-1">Identified Project Risks</h4>
            <p className="text-xs text-rose-600 dark:text-rose-400 font-medium">{meeting.risks || 'None reported'}</p>
          </div>
          <div>
            <h4 className="text-xs font-bold text-slate-500 uppercase tracking-wider mb-1">Next Meeting Date</h4>
            <p className="text-xs text-slate-800 dark:text-slate-200 font-semibold">{meeting.next_meeting || 'Not Mentioned'}</p>
          </div>
        </div>
      </div>
    </div>
  );
};

export default MeetingMinutes;
