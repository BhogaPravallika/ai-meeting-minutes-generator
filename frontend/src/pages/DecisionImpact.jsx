import React, { useEffect, useState } from 'react';
import { useSearchParams } from 'react-router-dom';
import { Zap, AlertCircle, ShieldAlert, CheckCircle2, ArrowRight, Layers } from 'lucide-react';
import api from '../services/api';

const DecisionImpact = () => {
  const [data, setData] = useState({ total_decisions: 0, high_risk_count: 0, medium_risk_count: 0, low_risk_count: 0, decisions: [] });
  const [meetings, setMeetings] = useState([]);
  const [selectedMeetingId, setSelectedMeetingId] = useState('');
  const [loading, setLoading] = useState(true);
  const [searchParams, setSearchParams] = useSearchParams();

  useEffect(() => {
    const loadMeetings = async () => {
      try {
        const res = await api.get('/meetings');
        const availableMeetings = res.data.meetings || [];
        setMeetings(availableMeetings);
        const requestedMeetingId = searchParams.get('meeting_id');
        const nextMeetingId = requestedMeetingId === 'all'
          ? 'all'
          : requestedMeetingId && availableMeetings.some((meeting) => String(meeting.id) === requestedMeetingId)
            ? requestedMeetingId
            : availableMeetings.length > 0 ? String(availableMeetings[0].id) : 'all';
        setSelectedMeetingId(nextMeetingId);
        if (nextMeetingId !== requestedMeetingId) {
          setSearchParams(nextMeetingId ? { meeting_id: nextMeetingId } : {});
        }
      } catch (err) {
        console.error('Error loading meetings:', err);
        setLoading(false);
      }
    };
    loadMeetings();
  }, []);

  useEffect(() => {
    if (selectedMeetingId) {
      fetchDecisionStats(selectedMeetingId);
    }
  }, [selectedMeetingId]);

  const fetchDecisionStats = async (meetingId) => {
    setLoading(true);
    try {
      const params = meetingId === 'all' ? {} : { meeting_id: meetingId };
      const res = await api.get('/decision-impact/stats', { params });
      setData(res.data || {});
    } catch (err) {
      console.error('Error loading decision impact stats:', err);
    } finally {
      setLoading(false);
    }
  };

  const handleMeetingChange = (event) => {
    const meetingId = event.target.value;
    setSelectedMeetingId(meetingId);
    setSearchParams({ meeting_id: meetingId });
  };

  const riskBadges = {
    'High': 'bg-rose-100 text-rose-700 dark:bg-rose-900/40 dark:text-rose-300 border-rose-300',
    'Medium': 'bg-amber-100 text-amber-700 dark:bg-amber-900/40 dark:text-amber-300 border-amber-300',
    'Low': 'bg-emerald-100 text-emerald-700 dark:bg-emerald-900/40 dark:text-emerald-300 border-emerald-300',
  };

  return (
    <div className="p-8 max-w-6xl mx-auto space-y-8">
      {/* Header */}
      <div>
        <h1 className="text-2xl font-extrabold text-slate-900 dark:text-white flex items-center">
          <Zap className="w-6 h-6 text-purple-600 mr-2" />
          AI Decision Impact Analyzer
        </h1>
        <p className="text-xs text-slate-500 dark:text-slate-400 mt-1">
          Predict ripple-effect impact & downstream risks of key strategic meeting decisions
        </p>
        <label className="inline-flex items-center gap-3 mt-5 text-xs font-semibold text-slate-600 dark:text-slate-300">
          <span>Analyze meeting</span>
          <select
            value={selectedMeetingId}
            onChange={handleMeetingChange}
            className="min-w-64 px-3 py-2 rounded-lg border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-900 text-slate-800 dark:text-white"
          >
            <option value="all">All meetings</option>
            {meetings.map((meeting) => (
              <option key={meeting.id} value={meeting.id}>{meeting.title}</option>
            ))}
          </select>
        </label>
      </div>

      {/* Overview KPI Cards */}
      <div className="grid grid-cols-1 sm:grid-cols-4 gap-5">
        <div className="glass-card p-5 rounded-2xl flex items-center justify-between">
          <div>
            <p className="text-xs font-semibold text-slate-500 uppercase">Total Decisions</p>
            <h3 className="text-2xl font-extrabold text-slate-900 dark:text-white mt-1">{data.total_decisions}</h3>
          </div>
          <Zap className="w-8 h-8 text-purple-500" />
        </div>

        <div className="glass-card p-5 rounded-2xl flex items-center justify-between">
          <div>
            <p className="text-xs font-semibold text-slate-500 uppercase">High Risk</p>
            <h3 className="text-2xl font-extrabold text-rose-600 dark:text-rose-400 mt-1">{data.high_risk_count}</h3>
          </div>
          <ShieldAlert className="w-8 h-8 text-rose-500" />
        </div>

        <div className="glass-card p-5 rounded-2xl flex items-center justify-between">
          <div>
            <p className="text-xs font-semibold text-slate-500 uppercase">Medium Risk</p>
            <h3 className="text-2xl font-extrabold text-amber-600 dark:text-amber-400 mt-1">{data.medium_risk_count}</h3>
          </div>
          <AlertCircle className="w-8 h-8 text-amber-500" />
        </div>

        <div className="glass-card p-5 rounded-2xl flex items-center justify-between">
          <div>
            <p className="text-xs font-semibold text-slate-500 uppercase">Low Risk</p>
            <h3 className="text-2xl font-extrabold text-emerald-600 dark:text-emerald-400 mt-1">{data.low_risk_count}</h3>
          </div>
          <CheckCircle2 className="w-8 h-8 text-emerald-500" />
        </div>
      </div>

      {/* Decision Cards */}
      {loading ? (
        <div className="text-center py-12 text-slate-400">Analyzing decision impacts...</div>
      ) : data.decisions.length === 0 ? (
        <div className="glass-card text-center py-12 px-6 rounded-2xl border border-slate-200 dark:border-slate-800">
          <CheckCircle2 className="w-10 h-10 text-emerald-500 mx-auto mb-3" />
          <h2 className="text-base font-bold text-slate-800 dark:text-white">No verified decision impacts yet</h2>
          <p className="text-sm text-slate-500 dark:text-slate-400 mt-2 max-w-lg mx-auto">Decision-impact cards appear only for decisions extracted from real uploaded meetings. Demo predictions are not shown.</p>
        </div>
      ) : (
        <div className="space-y-6">
          {data.decisions.map((item) => (
            <div key={item.id} className="glass-card p-6 rounded-2xl space-y-4 border border-slate-200 dark:border-slate-800">
              <div className="flex items-center justify-between">
                <span className="text-xs font-semibold text-slate-500 dark:text-slate-400">
                  Source: <strong>{item.meeting_title}</strong>
                </span>
                <span className={`px-3 py-1 font-bold text-xs rounded-full border ${riskBadges[item.risk_level]}`}>
                  {item.risk_level.toUpperCase()} RISK LEVEL
                </span>
              </div>

              {/* Decision Flow Tree */}
              <div className="p-4 bg-slate-50 dark:bg-slate-900/60 rounded-xl space-y-3 border border-slate-200 dark:border-slate-800">
                <div className="flex items-start space-x-2">
                  <span className="text-xs font-bold text-blue-600 dark:text-blue-400 uppercase w-28 shrink-0">
                    Decision:
                  </span>
                  <span className="text-sm font-semibold text-slate-900 dark:text-white">
                    {item.decision}
                  </span>
                </div>

                <div className="flex items-start space-x-2 pt-2 border-t border-slate-200 dark:border-slate-800">
                  <span className="text-xs font-bold text-rose-600 dark:text-rose-400 uppercase w-28 shrink-0 flex items-center">
                    <ArrowRight className="w-3.5 h-3.5 mr-1" />
                    Impact:
                  </span>
                  <span className="text-xs text-slate-700 dark:text-slate-300">
                    {item.impact}
                  </span>
                </div>
              </div>

              {/* Affected Modules & Recommendations */}
              <div className="grid grid-cols-1 md:grid-cols-2 gap-4 text-xs">
                <div className="p-3 bg-slate-100 dark:bg-slate-800/40 rounded-lg">
                  <h4 className="font-bold text-slate-700 dark:text-slate-300 uppercase tracking-wider mb-1 flex items-center">
                    <Layers className="w-3.5 h-3.5 text-purple-500 mr-1.5" />
                    Affected Modules
                  </h4>
                  <p className="text-slate-600 dark:text-slate-400">{item.affected_modules}</p>
                </div>

                <div className="p-3 bg-emerald-50/60 dark:bg-emerald-950/20 rounded-lg border border-emerald-500/20">
                  <h4 className="font-bold text-emerald-700 dark:text-emerald-300 uppercase tracking-wider mb-1">
                    AI Mitigation Recommendation
                  </h4>
                  <p className="text-slate-700 dark:text-slate-300">{item.recommendation}</p>
                </div>
              </div>
            </div>
          ))}
        </div>
      )}
    </div>
  );
};

export default DecisionImpact;
