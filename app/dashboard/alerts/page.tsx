'use client';

import React, { useEffect, useState } from 'react';
import {
  Bell,
  Search,
  Filter,
  CheckCircle2,
  Bookmark,
  ExternalLink,
  ThumbsDown,
  Sparkles,
  Calendar,
  Clock,
  CheckCheck,
  ChevronDown,
  Info,
  SlidersHorizontal,
} from 'lucide-react';

interface AlertItem {
  id: string;
  title: string;
  sourceUrl: string;
  matchedKeyword: string;
  relevanceReason: string;
  relevanceScore: number;
  matchType: 'KEYWORD' | 'PHRASE' | 'SEMANTIC_KEYWORD' | 'AI_SEMANTIC';
  excerpt: string;
  detectedDate: string;
  deadlineDate?: string | null;
  isRead: boolean;
  status: 'NEW' | 'SAVED' | 'APPLIED' | 'DISMISSED';
  userFeedback: 'UNRATED' | 'RELEVANT' | 'IRRELEVANT';
  structuredData?: string | null;
  watch: { id: string; name: string; startingUrl: string };
}

export default function AlertsPage() {
  const [alerts, setAlerts] = useState<AlertItem[]>([]);
  const [loading, setLoading] = useState(true);
  const [search, setSearch] = useState('');
  const [readFilter, setReadFilter] = useState<'ALL' | 'UNREAD' | 'READ'>('ALL');
  const [statusFilter, setStatusFilter] = useState<string>('ALL');
  const [watchFilter, setWatchFilter] = useState<string>('ALL');
  const [watchesList, setWatchesList] = useState<Array<{ id: string; name: string }>>([]);
  const [pagination, setPagination] = useState({ page: 1, totalPages: 1, unreadCount: 0 });
  const [feedbackMessage, setFeedbackMessage] = useState<string | null>(null);

  const loadAlerts = async (page: number = 1) => {
    setLoading(true);
    try {
      const params = new URLSearchParams();
      params.set('page', String(page));
      params.set('limit', '20');

      if (readFilter === 'UNREAD') params.set('isRead', 'false');
      if (readFilter === 'READ') params.set('isRead', 'true');
      if (statusFilter !== 'ALL') params.set('status', statusFilter);
      if (watchFilter !== 'ALL') params.set('watchId', watchFilter);
      if (search.trim()) params.set('search', search.trim());

      const res = await fetch(`/api/alerts?${params.toString()}`, { cache: 'no-store' });
      const data = await res.json();

      setAlerts(data.alerts || []);
      setPagination(data.pagination || { page: 1, totalPages: 1, unreadCount: 0 });
    } catch (err) {
      console.error('Failed to load alerts:', err);
    } finally {
      setLoading(false);
    }
  };

  const loadWatches = async () => {
    try {
      const res = await fetch('/api/watches', { cache: 'no-store' });
      const data = await res.json();
      setWatchesList(data.watches || []);
    } catch (err) {
      console.error('Failed to load watches list:', err);
    }
  };

  useEffect(() => {
    loadWatches();
  }, []);

  useEffect(() => {
    loadAlerts(1);
  }, [readFilter, statusFilter, watchFilter]);

  const handleSearchSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    loadAlerts(1);
  };

  const handleUpdateStatus = async (alertId: string, status: string) => {
    try {
      await fetch(`/api/alerts/${alertId}`, {
        method: 'PATCH',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ status, isRead: true }),
      });
      setFeedbackMessage(`Alert updated to ${status}`);
      setTimeout(() => setFeedbackMessage(null), 3000);
      await loadAlerts(pagination.page);
    } catch (err) {
      console.error('Failed to update alert status:', err);
    }
  };

  const handleMarkFeedback = async (alertId: string, feedback: 'RELEVANT' | 'IRRELEVANT') => {
    try {
      await fetch(`/api/alerts/${alertId}`, {
        method: 'PATCH',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ userFeedback: feedback }),
      });

      if (feedback === 'IRRELEVANT') {
        setFeedbackMessage(
          'Marked as irrelevant! Future scans will downrank or filter similar false positives for this watch.'
        );
      } else {
        setFeedbackMessage('Marked as relevant! Thank you for the feedback.');
      }
      setTimeout(() => setFeedbackMessage(null), 5000);
      await loadAlerts(pagination.page);
    } catch (err) {
      console.error('Failed to record feedback:', err);
    }
  };

  const handleMarkAllRead = async () => {
    try {
      const res = await fetch('/api/alerts', {
        method: 'PATCH',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ action: 'mark_all_read' }),
      });
      if (res.ok) {
        setFeedbackMessage('All alerts marked as read');
        setTimeout(() => setFeedbackMessage(null), 3000);
        await loadAlerts(1);
      }
    } catch (err) {
      console.error('Failed to mark all read:', err);
    }
  };

  return (
    <div className="space-y-6">
      {/* Top Header */}
      <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4">
        <div>
          <h1 className="text-xl sm:text-2xl font-bold text-slate-900 tracking-tight">Opportunity Alerts</h1>
          <p className="text-xs sm:text-sm text-slate-500 mt-1">
            New notices matching your keywords and semantic criteria on your selected websites.
          </p>
        </div>

        {pagination.unreadCount > 0 && (
          <button
            onClick={handleMarkAllRead}
            className="inline-flex items-center px-3.5 py-2 border border-slate-300 rounded-xl text-xs font-semibold text-slate-700 bg-white hover:bg-slate-50 shadow-sm transition-colors"
          >
            <CheckCheck className="h-4 w-4 mr-1.5 text-blue-600" />
            Mark all ({pagination.unreadCount}) as read
          </button>
        )}
      </div>

      {feedbackMessage && (
        <div className="p-3 bg-blue-50 border border-blue-200 text-blue-800 rounded-xl text-xs font-medium flex items-center justify-between animate-fadeIn">
          <span>{feedbackMessage}</span>
          <button onClick={() => setFeedbackMessage(null)} className="font-semibold underline ml-2">
            Dismiss
          </button>
        </div>
      )}

      {/* Filter Toolbar */}
      <div className="bg-white p-4 rounded-2xl border border-slate-200 shadow-sm space-y-3">
        <form onSubmit={handleSearchSubmit} className="flex gap-2">
          <div className="relative flex-1">
            <Search className="h-4 w-4 absolute left-3 top-3 text-slate-400" />
            <input
              type="text"
              value={search}
              onChange={(e) => setSearch(e.target.value)}
              placeholder="Search by keyword, notice title, or excerpt content..."
              className="w-full pl-9 pr-3 py-2 border border-slate-300 rounded-xl text-xs placeholder-slate-400 focus:outline-none focus:ring-2 focus:ring-blue-500 text-slate-900"
            />
          </div>
          <button
            type="submit"
            className="px-4 py-2 bg-slate-900 hover:bg-slate-800 text-white rounded-xl text-xs font-semibold transition-colors shrink-0"
          >
            Search
          </button>
        </form>

        <div className="flex flex-wrap items-center justify-between gap-3 pt-2 border-t border-slate-100">
          {/* Read / Unread Tabs */}
          <div className="flex items-center space-x-1 bg-slate-100 p-1 rounded-xl text-xs font-medium">
            <button
              onClick={() => setReadFilter('ALL')}
              className={`px-3 py-1 rounded-lg transition-colors ${
                readFilter === 'ALL' ? 'bg-white text-slate-900 shadow-sm font-semibold' : 'text-slate-600 hover:text-slate-900'
              }`}
            >
              All Alerts
            </button>
            <button
              onClick={() => setReadFilter('UNREAD')}
              className={`px-3 py-1 rounded-lg transition-colors flex items-center ${
                readFilter === 'UNREAD' ? 'bg-white text-blue-600 shadow-sm font-semibold' : 'text-slate-600 hover:text-slate-900'
              }`}
            >
              Unread
              {pagination.unreadCount > 0 && (
                <span className="ml-1.5 px-1.5 py-0.2 bg-red-500 text-white rounded-full text-[10px] font-bold">
                  {pagination.unreadCount}
                </span>
              )}
            </button>
            <button
              onClick={() => setReadFilter('READ')}
              className={`px-3 py-1 rounded-lg transition-colors ${
                readFilter === 'READ' ? 'bg-white text-slate-900 shadow-sm font-semibold' : 'text-slate-600 hover:text-slate-900'
              }`}
            >
              Read
            </button>
          </div>

          {/* Dropdown Filters */}
          <div className="flex flex-wrap items-center gap-2">
            {/* Watch Source Filter */}
            <select
              value={watchFilter}
              onChange={(e) => setWatchFilter(e.target.value)}
              className="text-xs border border-slate-300 rounded-lg px-2.5 py-1.5 bg-white text-slate-700 focus:outline-none focus:ring-2 focus:ring-blue-500"
            >
              <option value="ALL">All Watch Sources</option>
              {watchesList.map((w) => (
                <option key={w.id} value={w.id}>
                  {w.name}
                </option>
              ))}
            </select>

            {/* Status Filter */}
            <select
              value={statusFilter}
              onChange={(e) => setStatusFilter(e.target.value)}
              className="text-xs border border-slate-300 rounded-lg px-2.5 py-1.5 bg-white text-slate-700 focus:outline-none focus:ring-2 focus:ring-blue-500"
            >
              <option value="ALL">All Statuses</option>
              <option value="NEW">New</option>
              <option value="SAVED">Saved</option>
              <option value="APPLIED">Applied</option>
              <option value="DISMISSED">Dismissed</option>
            </select>
          </div>
        </div>
      </div>

      {/* Alerts Stream */}
      {loading ? (
        <div className="space-y-3 animate-pulse">
          {[1, 2, 3, 4].map((i) => (
            <div key={i} className="h-40 bg-slate-200 rounded-2xl"></div>
          ))}
        </div>
      ) : alerts.length === 0 ? (
        <div className="bg-white p-12 rounded-2xl border border-slate-200 text-center space-y-3">
          <div className="w-12 h-12 bg-slate-100 rounded-full flex items-center justify-center mx-auto text-slate-400">
            <Bell className="h-6 w-6" />
          </div>
          <h3 className="font-bold text-slate-900 text-base">No matching alerts found</h3>
          <p className="text-xs text-slate-500 max-w-sm mx-auto">
            Try adjusting your search query or filter settings. Scans will automatically trigger based on your watch frequency.
          </p>
        </div>
      ) : (
        <div className="space-y-4">
          {alerts.map((alert) => {
            let structured: Record<string, string> = {};
            try {
              if (alert.structuredData) structured = JSON.parse(alert.structuredData);
            } catch {}

            return (
              <div
                key={alert.id}
                className={`bg-white rounded-2xl border p-5 transition-all shadow-sm ${
                  !alert.isRead ? 'border-blue-400 shadow bg-blue-50/15' : 'border-slate-200'
                }`}
              >
                {/* Header row */}
                <div className="flex flex-col sm:flex-row sm:items-start justify-between gap-3">
                  <div className="space-y-1.5">
                    <div className="flex flex-wrap items-center gap-2">
                      <span className="text-[11px] font-bold bg-slate-100 text-slate-700 px-2.5 py-0.5 rounded-full">
                        {alert.watch.name}
                      </span>

                      {/* Match reason badge */}
                      <span
                        className={`text-[11px] font-bold px-2.5 py-0.5 rounded-full flex items-center ${
                          alert.matchType === 'KEYWORD' || alert.matchType === 'PHRASE'
                            ? 'bg-emerald-100 text-emerald-800'
                            : 'bg-purple-100 text-purple-800'
                        }`}
                      >
                        {alert.matchType === 'KEYWORD' || alert.matchType === 'PHRASE' ? (
                          `Matched Keyword: "${alert.matchedKeyword}"`
                        ) : (
                          <>
                            <Sparkles className="h-3 w-3 mr-1" />
                            Semantic Match: &quot;{alert.matchedKeyword}&quot;
                          </>
                        )}
                      </span>

                      {/* Status badge */}
                      {alert.status !== 'NEW' && (
                        <span
                          className={`text-[10px] font-bold px-2 py-0.5 rounded ${
                            alert.status === 'SAVED'
                              ? 'bg-amber-100 text-amber-800'
                              : alert.status === 'APPLIED'
                              ? 'bg-blue-100 text-blue-800'
                              : 'bg-slate-200 text-slate-600'
                          }`}
                        >
                          {alert.status}
                        </span>
                      )}

                      {!alert.isRead && (
                        <span className="text-[10px] font-bold bg-blue-600 text-white px-1.5 py-0.5 rounded">
                          UNREAD
                        </span>
                      )}
                    </div>

                    <h3 className="font-bold text-slate-900 text-base leading-snug">{alert.title}</h3>

                    <p className="text-xs text-slate-500">{alert.relevanceReason}</p>
                  </div>

                  {/* Deadline & Dates */}
                  <div className="text-right shrink-0 space-y-1">
                    {alert.deadlineDate && (
                      <div className="inline-flex items-center bg-red-50 border border-red-200 text-red-700 px-2.5 py-1 rounded-lg text-xs font-bold">
                        <Calendar className="h-3.5 w-3.5 mr-1" />
                        Deadline: {new Date(alert.deadlineDate).toLocaleDateString()}
                      </div>
                    )}
                    <div className="text-[11px] text-slate-400">
                      Detected: {new Date(alert.detectedDate).toLocaleDateString()} at{' '}
                      {new Date(alert.detectedDate).toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })}
                    </div>
                  </div>
                </div>

                {/* Excerpt box */}
                <div className="mt-3 bg-slate-50 rounded-xl p-3 border border-slate-100 text-xs text-slate-700 leading-relaxed font-sans">
                  <span className="font-semibold text-slate-400 text-[10px] uppercase tracking-wide block mb-1">
                    Source Page Excerpt:
                  </span>
                  &quot;{alert.excerpt}&quot;
                </div>

                {/* Structured AI / Heuristic extraction details */}
                {alert.structuredData && (
                  <div className="mt-3 grid grid-cols-2 sm:grid-cols-4 gap-2 text-xs bg-slate-100/70 p-3 rounded-xl border border-slate-200/80">
                    {structured.roleOrExam && (
                      <div>
                        <span className="text-[10px] text-slate-400 block font-semibold uppercase">Role / Exam</span>
                        <span className="font-medium text-slate-800">{structured.roleOrExam}</span>
                      </div>
                    )}
                    {structured.eligibility && (
                      <div>
                        <span className="text-[10px] text-slate-400 block font-semibold uppercase">Eligibility</span>
                        <span className="font-medium text-slate-800 truncate block" title={structured.eligibility}>
                          {structured.eligibility}
                        </span>
                      </div>
                    )}
                    {structured.location && (
                      <div>
                        <span className="text-[10px] text-slate-400 block font-semibold uppercase">Location</span>
                        <span className="font-medium text-slate-800">{structured.location}</span>
                      </div>
                    )}
                    {structured.stipendOrSalary && (
                      <div>
                        <span className="text-[10px] text-slate-400 block font-semibold uppercase">Stipend / Salary</span>
                        <span className="font-medium text-slate-800">{structured.stipendOrSalary}</span>
                      </div>
                    )}
                  </div>
                )}

                {/* Action Toolbar */}
                <div className="mt-4 pt-3 border-t border-slate-100 flex flex-wrap items-center justify-between gap-2 text-xs">
                  <div className="flex items-center space-x-2">
                    <a
                      href={alert.sourceUrl}
                      target="_blank"
                      rel="noopener noreferrer"
                      className="inline-flex items-center px-3 py-1.5 bg-blue-600 hover:bg-blue-700 text-white rounded-lg font-semibold transition-colors"
                    >
                      Open Original Source <ExternalLink className="h-3 w-3 ml-1.5" />
                    </a>
                  </div>

                  <div className="flex flex-wrap items-center gap-1.5">
                    {alert.status !== 'SAVED' && (
                      <button
                        onClick={() => handleUpdateStatus(alert.id, 'SAVED')}
                        className="inline-flex items-center px-2.5 py-1.5 rounded-lg border border-slate-300 text-slate-700 hover:bg-slate-50 font-medium transition-colors"
                      >
                        <Bookmark className="h-3.5 w-3.5 mr-1" />
                        Save Opportunity
                      </button>
                    )}

                    {alert.status !== 'APPLIED' && (
                      <button
                        onClick={() => handleUpdateStatus(alert.id, 'APPLIED')}
                        className="inline-flex items-center px-2.5 py-1.5 rounded-lg bg-emerald-50 border border-emerald-200 text-emerald-800 hover:bg-emerald-100 font-medium transition-colors"
                      >
                        <CheckCircle2 className="h-3.5 w-3.5 mr-1" />
                        Mark as Applied
                      </button>
                    )}

                    {/* Irrelevant feedback button */}
                    {alert.userFeedback !== 'IRRELEVANT' ? (
                      <button
                        onClick={() => handleMarkFeedback(alert.id, 'IRRELEVANT')}
                        className="inline-flex items-center px-2.5 py-1.5 rounded-lg border border-slate-200 text-slate-500 hover:text-red-700 hover:bg-red-50 text-xs transition-colors"
                        title="Teach system: this notice is not relevant to my watch"
                      >
                        <ThumbsDown className="h-3.5 w-3.5 mr-1" />
                        Irrelevant
                      </button>
                    ) : (
                      <span className="text-[11px] text-red-600 font-semibold px-2 py-1 bg-red-50 rounded-lg">
                        Marked Irrelevant
                      </span>
                    )}

                    <button
                      onClick={() => handleUpdateStatus(alert.id, 'DISMISSED')}
                      className="px-2 py-1.5 text-slate-400 hover:text-slate-600 text-xs font-medium"
                    >
                      Dismiss
                    </button>
                  </div>
                </div>
              </div>
            );
          })}
        </div>
      )}

      {/* Pagination Controls */}
      {pagination.totalPages > 1 && (
        <div className="flex items-center justify-between pt-4 border-t border-slate-200 text-xs text-slate-600">
          <span>
            Page {pagination.page} of {pagination.totalPages}
          </span>
          <div className="space-x-2">
            <button
              disabled={pagination.page <= 1}
              onClick={() => loadAlerts(pagination.page - 1)}
              className="px-3 py-1.5 border border-slate-300 rounded-lg disabled:opacity-40 hover:bg-slate-50 font-medium"
            >
              Previous
            </button>
            <button
              disabled={pagination.page >= pagination.totalPages}
              onClick={() => loadAlerts(pagination.page + 1)}
              className="px-3 py-1.5 border border-slate-300 rounded-lg disabled:opacity-40 hover:bg-slate-50 font-medium"
            >
              Next
            </button>
          </div>
        </div>
      )}
    </div>
  );
}
