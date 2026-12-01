import React, { useEffect, useMemo, useState } from 'react';
import { AlertTriangle, CheckCircle2, FileText, Lightbulb, Search, ShieldAlert, X } from 'lucide-react';
import api from '../services/api';

const MissingInfo = () => {
  const [data, setData] = useState({ average_score: 100, total_alerts: 0, reports: [] });
  const [loading, setLoading] = useState(true);
  const [searchTerm, setSearchTerm] = useState('');

  useEffect(() => {
    fetchValidationStats();
  }, []);

  const fetchValidationStats = async () => {
    setLoading(true);
    try {
      const res = await api.get('/validation/stats');
      setData(res.data || {});
    } catch (err) {
      console.error('Error fetching validation stats:', err);
    } finally {
      setLoading(false);
    }
  };

  const filteredReports = useMemo(() => {
    const query = searchTerm.trim().toLowerCase();
    const reports = data.reports || [];
    if (!query) return reports;
    return reports.filter((report) =>
      `${report.meeting_title || ''} ${report.meeting_date || ''}`.toLowerCase().includes(query)
    );
  }, [data.reports, searchTerm]);

  return (
    <div className="p-8 max-w-6xl mx-auto space-y-8">
      {/* Header */}
      <div>
        <h1 className="text-2xl font-extrabold text-slate-900 dark:text-white flex items-center">
          <AlertTriangle className="w-6 h-6 text-amber-500 mr-2" />
          AI Missing Information Detector
        </h1>
        <p className="text-xs text-slate-500 dark:text-slate-400 mt-1">
          Automated meeting completeness validation & quality scoring
        </p>
      </div>

      {/* Overview Cards */}
      <div className="grid grid-cols-1 sm:grid-cols-3 gap-6">
        <div className="glass-card p-6 rounded-2xl flex items-center justify-between">
          <div>
            <p className="text-xs font-semibold text-slate-500 uppercase">Average Validation Score</p>
            <h3 className="text-3xl font-extrabold text-blue-600 dark:text-blue-400 mt-1">
              {data.average_score}%
            </h3>
          </div>
          <div className="w-12 h-12 rounded-xl bg-blue-500/10 text-blue-600 flex items-center justify-center font-bold">
            Score
          </div>
        </div>

        <div className="glass-card p-6 rounded-2xl flex items-center justify-between">
          <div>
            <p className="text-xs font-semibold text-slate-500 uppercase">Total Missing Information Alerts</p>
            <h3 className="text-3xl font-extrabold text-rose-600 dark:text-rose-400 mt-1">
              {data.total_alerts}
            </h3>
          </div>
          <ShieldAlert className="w-10 h-10 text-rose-500" />
        </div>

        <div className="glass-card p-6 rounded-2xl flex items-center justify-between">
          <div>
            <p className="text-xs font-semibold text-slate-500 uppercase">Missing Deadlines Count</p>
            <h3 className="text-3xl font-extrabold text-amber-600 dark:text-amber-400 mt-1">
              {data.missing_deadlines_count || 0}
            </h3>
          </div>
          <AlertTriangle className="w-10 h-10 text-amber-500" />
        </div>
      </div>

      {/* Meeting Search */}
      <div className="glass-card p-4 rounded-2xl border border-slate-200 dark:border-slate-800">
        <label htmlFor="missing-info-search" className="block text-xs font-bold text-slate-700 dark:text-slate-300 mb-2">
          Search a Meeting's Missing Information
        </label>
        <div className="relative">
          <Search className="absolute left-3.5 top-3 w-4 h-4 text-slate-400" />
          <input
            id="missing-info-search"
            type="search"
            value={searchTerm}
            onChange={(event) => setSearchTerm(event.target.value)}
            placeholder="Search by meeting title or date..."
            className="w-full pl-10 pr-10 py-2.5 bg-slate-50 dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-xl text-sm text-slate-900 dark:text-white focus:outline-none focus:border-blue-500"
          />
          {searchTerm && (
            <button
              type="button"
              onClick={() => setSearchTerm('')}
              className="absolute right-3 top-2.5 p-0.5 text-slate-400 hover:text-slate-700 dark:hover:text-white"
              aria-label="Clear meeting search"
            >
              <X className="w-4 h-4" />
            </button>
          )}
        </div>
        {!loading && searchTerm && (
          <p className="text-xs text-slate-500 mt-2">{filteredReports.length} matching meeting{filteredReports.length === 1 ? '' : 's'}.</p>
        )}
      </div>

      {/* Validation Reports List */}
      {loading ? (
        <div className="text-center py-12 text-slate-400">Analyzing meeting completeness...</div>
      ) : filteredReports.length === 0 ? (
        <div className="text-center py-12 text-slate-400">No meeting reports evaluated yet.</div>
      ) : (
        <div className="space-y-6">
          {filteredReports.map((rep) => (
            <div key={rep.id} className="glass-card p-6 rounded-2xl space-y-4 border border-slate-200 dark:border-slate-800">
              <div className="flex items-center justify-between border-b border-slate-200 dark:border-slate-800 pb-4">
                <div>
                  <h3 className="text-lg font-bold text-slate-900 dark:text-white">{rep.meeting_title}</h3>
                  <p className="text-xs text-slate-500">Meeting Date: {rep.meeting_date}</p>
                </div>
                <span className={`px-4 py-1.5 rounded-full font-extrabold text-sm ${
                  rep.completeness_score >= 80 
                    ? 'bg-emerald-100 text-emerald-700 dark:bg-emerald-900/40 dark:text-emerald-300'
                    : 'bg-amber-100 text-amber-700 dark:bg-amber-900/40 dark:text-amber-300'
                }`}>
                  Completeness Score: {rep.completeness_score}%
                </span>
              </div>

              <div className="grid grid-cols-1 md:grid-cols-2 gap-6 text-xs">
                {/* Missing Owners */}
                <div className="space-y-2">
                  <h4 className="font-bold text-rose-600 dark:text-rose-400 uppercase tracking-wider">
                    Missing Task Owners / Assignees
                  </h4>
                  {rep.missing_owners.length > 0 ? (
                    <ul className="space-y-1 text-slate-700 dark:text-slate-300">
                      {rep.missing_owners.map((mo, i) => (
                        <li key={i} className="flex items-center space-x-1.5">
                          <span className="text-rose-500 font-bold">•</span>
                          <span>{mo}</span>
                        </li>
                      ))}
                    </ul>
                  ) : (
                    <p className="text-emerald-600 font-semibold">✔ All tasks have designated owners.</p>
                  )}
                </div>

                {/* Missing Deadlines */}
                <div className="space-y-2">
                  <h4 className="font-bold text-amber-600 dark:text-amber-400 uppercase tracking-wider">
                    Missing Task Completion Deadlines
                  </h4>
                  {rep.missing_deadlines.length > 0 ? (
                    <ul className="space-y-1 text-slate-700 dark:text-slate-300">
                      {rep.missing_deadlines.map((md, i) => (
                        <li key={i} className="flex items-center space-x-1.5">
                          <span className="text-amber-500 font-bold">•</span>
                          <span>{md}</span>
                        </li>
                      ))}
                    </ul>
                  ) : (
                    <p className="text-emerald-600 font-semibold">✔ All tasks have target completion dates.</p>
                  )}
                </div>
              </div>

              {/* Suggestions */}
              {rep.suggestions && rep.suggestions.length > 0 && (
                <div className="pt-4 border-t border-slate-200 dark:border-slate-800 bg-blue-50/50 dark:bg-slate-900/40 p-4 rounded-xl">
                  <h4 className="text-xs font-bold text-blue-700 dark:text-blue-300 flex items-center mb-2">
                    <Lightbulb className="w-4 h-4 text-amber-500 mr-1.5" />
                    AI Suggestions to Improve Meeting Quality
                  </h4>
                  <ul className="space-y-1 text-xs text-slate-700 dark:text-slate-300">
                    {rep.suggestions.map((sug, i) => (
                      <li key={i} className="flex items-start space-x-1.5">
                        <span className="text-blue-500 font-bold">→</span>
                        <span>{sug}</span>
                      </li>
                    ))}
                  </ul>
                </div>
              )}
            </div>
          ))}
        </div>
      )}
    </div>
  );
};

export default MissingInfo;
