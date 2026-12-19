'use client';

import React, { useEffect, useState } from 'react';
import {
  Globe,
  Plus,
  Play,
  Pause,
  Trash2,
  Edit2,
  RefreshCw,
  ExternalLink,
  History,
  AlertCircle,
  CheckCircle2,
  X,
  FileText,
  Clock,
  Sparkles,
  ShieldAlert,
} from 'lucide-react';

interface WatchItem {
  id: string;
  name: string;
  startingUrl: string;
  normalizedDomain: string;
  trackingMode: 'SINGLE_PAGE' | 'DOMAIN';
  keywords: string;
  interestDescription?: string | null;
  checkFrequency: 'HOURLY' | 'SIX_HOURLY' | 'DAILY';
  isPaused: boolean;
  lastCheckedAt?: string | null;
  nextCheckAt?: string | null;
  lastError?: string | null;
  consecutiveErrors: number;
  alertsCount: number;
  changeLogs?: Array<{
    id: string;
    status: string;
    pagesScanned: number;
    matchesFound: number;
    errorMessage?: string | null;
    durationMs: number;
    createdAt: string;
  }>;
}

export default function WatchesPage() {
  const [watches, setWatches] = useState<WatchItem[]>([]);
  const [loading, setLoading] = useState(true);
  const [scanningId, setScanningId] = useState<string | null>(null);
  const [modalOpen, setModalOpen] = useState(false);
  const [editingWatch, setEditingWatch] = useState<WatchItem | null>(null);
  const [historyWatch, setHistoryWatch] = useState<WatchItem | null>(null);
  const [notification, setNotification] = useState<{ type: 'success' | 'error'; text: string } | null>(null);

  // Form State
  const [name, setName] = useState('');
  const [startingUrl, setStartingUrl] = useState('');
  const [trackingMode, setTrackingMode] = useState<'SINGLE_PAGE' | 'DOMAIN'>('SINGLE_PAGE');
  const [keywords, setKeywords] = useState('');
  const [interestDescription, setInterestDescription] = useState('');
  const [checkFrequency, setCheckFrequency] = useState<'HOURLY' | 'SIX_HOURLY' | 'DAILY'>('SIX_HOURLY');
  const [submitting, setSubmitting] = useState(false);

  const loadWatches = async () => {
    try {
      const res = await fetch('/api/watches', { cache: 'no-store' });
      const data = await res.json();
      setWatches(data.watches || []);
    } catch (err) {
      console.error('Failed to load watches:', err);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    loadWatches();
  }, []);

  const openCreateModal = () => {
    setEditingWatch(null);
    setName('');
    setStartingUrl('');
    setTrackingMode('SINGLE_PAGE');
    setKeywords('');
    setInterestDescription('');
    setCheckFrequency('SIX_HOURLY');
    setModalOpen(true);
  };

  const openEditModal = (w: WatchItem) => {
    setEditingWatch(w);
    setName(w.name);
    setStartingUrl(w.startingUrl);
    setTrackingMode(w.trackingMode);
    setKeywords(w.keywords);
    setInterestDescription(w.interestDescription || '');
    setCheckFrequency(w.checkFrequency);
    setModalOpen(true);
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setSubmitting(true);
    setNotification(null);

    const payload = {
      name,
      startingUrl,
      trackingMode,
      keywords,
      interestDescription: interestDescription || null,
      checkFrequency,
    };

    try {
      let res: Response;
      if (editingWatch) {
        res = await fetch(`/api/watches/${editingWatch.id}`, {
          method: 'PATCH',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify(payload),
        });
      } else {
        res = await fetch('/api/watches', {
          method: 'POST',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify(payload),
        });
      }

      const data = await res.json();
      if (!res.ok) throw new Error(data.error || 'Failed to save watch');

      setModalOpen(false);
      setNotification({
        type: 'success',
        text: editingWatch ? 'Watch updated successfully!' : 'Watch created! Triggering initial check.',
      });

      await loadWatches();

      // Trigger immediate scan for newly created watch
      if (!editingWatch && data.watch?.id) {
        handleScanNow(data.watch.id);
      }
    } catch (err: unknown) {
      const error = err as Error;
      setNotification({ type: 'error', text: error.message });
    } finally {
      setSubmitting(false);
    }
  };

  const handleScanNow = async (watchId: string) => {
    setScanningId(watchId);
    setNotification(null);
    try {
      const res = await fetch(`/api/watches/${watchId}/scan`, { method: 'POST' });
      const data = await res.json();
      if (res.ok) {
        setNotification({
          type: 'success',
          text: data.message || 'Scan completed successfully!',
        });
        await loadWatches();
      } else {
        setNotification({ type: 'error', text: data.error || 'Scan failed' });
      }
    } catch {
      setNotification({ type: 'error', text: 'Error triggering scan' });
    } finally {
      setScanningId(null);
      setTimeout(() => setNotification(null), 5000);
    }
  };

  const handleTogglePause = async (w: WatchItem) => {
    try {
      const res = await fetch(`/api/watches/${w.id}`, {
        method: 'PATCH',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ isPaused: !w.isPaused }),
      });
      if (res.ok) {
        setNotification({
          type: 'success',
          text: `Watch ${w.isPaused ? 'resumed' : 'paused'}`,
        });
        await loadWatches();
      }
    } catch {
      setNotification({ type: 'error', text: 'Failed to update watch status' });
    }
  };

  const handleDelete = async (watchId: string, watchName: string) => {
    if (!confirm(`Are you sure you want to delete "${watchName}"? All associated alerts will also be removed.`)) {
      return;
    }

    try {
      const res = await fetch(`/api/watches/${watchId}`, { method: 'DELETE' });
      if (res.ok) {
        setNotification({ type: 'success', text: `Watch "${watchName}" deleted.` });
        await loadWatches();
      }
    } catch {
      setNotification({ type: 'error', text: 'Failed to delete watch' });
    }
  };

  if (loading) {
    return (
      <div className="space-y-4 animate-pulse">
        <div className="h-8 bg-slate-200 rounded w-1/4"></div>
        <div className="space-y-3">
          {[1, 2, 3].map((i) => (
            <div key={i} className="h-32 bg-slate-200 rounded-2xl"></div>
          ))}
        </div>
      </div>
    );
  }

  return (
    <div className="space-y-6">
      {/* Top Header */}
      <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4">
        <div>
          <h1 className="text-xl sm:text-2xl font-bold text-slate-900 tracking-tight">Website Watches</h1>
          <p className="text-xs sm:text-sm text-slate-500 mt-1">
            Configure public websites to monitor for opportunities. Scans run exclusively on your specified URLs.
          </p>
        </div>
        <button
          onClick={openCreateModal}
          className="inline-flex items-center justify-center px-4 py-2.5 bg-blue-600 hover:bg-blue-700 text-white rounded-xl text-sm font-semibold shadow-sm transition-colors"
        >
          <Plus className="h-4 w-4 mr-1.5" />
          Create New Watch
        </button>
      </div>

      {notification && (
        <div
          className={`p-3.5 rounded-xl text-xs font-medium flex items-center justify-between border ${
            notification.type === 'success'
              ? 'bg-emerald-50 text-emerald-800 border-emerald-200'
              : 'bg-red-50 text-red-800 border-red-200'
          }`}
        >
          <span>{notification.text}</span>
          <button onClick={() => setNotification(null)} className="font-semibold underline ml-2">
            Dismiss
          </button>
        </div>
      )}

      {/* Watches List */}
      {watches.length === 0 ? (
        <div className="bg-white rounded-2xl border border-slate-200 p-10 text-center space-y-4">
          <div className="w-14 h-14 bg-blue-50 text-blue-600 rounded-2xl flex items-center justify-center mx-auto">
            <Globe className="h-7 w-7" />
          </div>
          <div>
            <h3 className="text-base font-semibold text-slate-900">No website watches yet</h3>
            <p className="text-xs text-slate-500 max-w-md mx-auto mt-1">
              Add a public opportunity page, scholarship board, or company careers site URL to start receiving automated alerts.
            </p>
          </div>
          <button
            onClick={openCreateModal}
            className="inline-flex items-center px-4 py-2 bg-blue-600 text-white rounded-xl text-xs font-semibold hover:bg-blue-700 transition-colors"
          >
            <Plus className="h-4 w-4 mr-1" /> Add Your First Watch
          </button>
        </div>
      ) : (
        <div className="space-y-4">
          {watches.map((w) => {
            const isScanning = scanningId === w.id;
            const keywordsArray = w.keywords.split(/[,;\n]+/).map((k) => k.trim()).filter(Boolean);

            return (
              <div
                key={w.id}
                className={`bg-white rounded-2xl border p-5 transition-all shadow-sm ${
                  w.isPaused ? 'border-slate-200 opacity-80 bg-slate-50/50' : 'border-slate-200 hover:border-slate-300'
                }`}
              >
                <div className="flex flex-col lg:flex-row lg:items-center justify-between gap-4">
                  {/* Left: Info */}
                  <div className="space-y-2 flex-1 min-w-0">
                    <div className="flex flex-wrap items-center gap-2">
                      <h3 className="font-bold text-slate-900 text-base">{w.name}</h3>
                      <span
                        className={`text-[10px] font-bold px-2.5 py-0.5 rounded-full ${
                          w.isPaused ? 'bg-amber-100 text-amber-800' : 'bg-emerald-100 text-emerald-800'
                        }`}
                      >
                        {w.isPaused ? 'Paused' : 'Active'}
                      </span>
                      <span className="text-[10px] font-semibold bg-slate-100 text-slate-700 px-2.5 py-0.5 rounded-full">
                        {w.trackingMode === 'DOMAIN' ? 'Domain Mode (Same host only)' : 'Single Page'}
                      </span>
                      <span className="text-[10px] font-medium text-slate-500 bg-slate-50 border border-slate-200 px-2 py-0.5 rounded-full flex items-center">
                        <Clock className="h-2.5 w-2.5 mr-1" />
                        {w.checkFrequency.replace('_', ' ')}
                      </span>
                    </div>

                    <div className="flex items-center space-x-2 text-xs text-slate-500">
                      <span className="truncate max-w-md font-mono">{w.startingUrl}</span>
                      <a
                        href={w.startingUrl}
                        target="_blank"
                        rel="noopener noreferrer"
                        className="text-blue-600 hover:text-blue-800 shrink-0"
                      >
                        <ExternalLink className="h-3.5 w-3.5" />
                      </a>
                    </div>

                    {/* Keywords pills */}
                    <div className="flex flex-wrap items-center gap-1.5 pt-1">
                      <span className="text-[11px] font-semibold text-slate-400">Keywords:</span>
                      {keywordsArray.map((kw, idx) => (
                        <span
                          key={idx}
                          className="text-[11px] font-medium bg-blue-50 text-blue-700 border border-blue-100 px-2 py-0.5 rounded-md"
                        >
                          {kw}
                        </span>
                      ))}
                    </div>

                    {/* Natural language interest description */}
                    {w.interestDescription && (
                      <p className="text-xs text-purple-800 bg-purple-50/70 p-2 rounded-lg border border-purple-100 flex items-start space-x-1.5">
                        <Sparkles className="h-3.5 w-3.5 text-purple-600 shrink-0 mt-0.5" />
                        <span>
                          <strong>Interest:</strong> {w.interestDescription}
                        </span>
                      </p>
                    )}

                    {w.lastError && (
                      <p className="text-xs text-red-700 bg-red-50 p-2 rounded-lg border border-red-200 flex items-center">
                        <AlertCircle className="h-3.5 w-3.5 mr-1.5 shrink-0" />
                        Last error: {w.lastError} ({w.consecutiveErrors} consecutive)
                      </p>
                    )}
                  </div>

                  {/* Right: Actions & Timestamps */}
                  <div className="flex flex-col sm:flex-row lg:flex-col items-start lg:items-end justify-between gap-3 shrink-0 pt-3 lg:pt-0 border-t lg:border-t-0 border-slate-100">
                    <div className="text-[11px] text-slate-500 space-y-0.5 text-left lg:text-right">
                      <div>
                        Last checked:{' '}
                        <span className="font-medium text-slate-700">
                          {w.lastCheckedAt ? new Date(w.lastCheckedAt).toLocaleTimeString() : 'Never'}
                        </span>
                      </div>
                      <div>
                        Next check:{' '}
                        <span className="font-medium text-slate-700">
                          {w.nextCheckAt ? new Date(w.nextCheckAt).toLocaleTimeString() : 'Pending'}
                        </span>
                      </div>
                      <div className="text-blue-600 font-semibold">{w.alertsCount} alerts generated</div>
                    </div>

                    <div className="flex flex-wrap items-center gap-1.5">
                      <button
                        onClick={() => handleScanNow(w.id)}
                        disabled={isScanning || w.isPaused}
                        className="inline-flex items-center px-3 py-1.5 bg-blue-50 hover:bg-blue-100 text-blue-700 border border-blue-200 rounded-lg text-xs font-semibold transition-colors disabled:opacity-50"
                        title="Run check immediately"
                      >
                        <RefreshCw className={`h-3.5 w-3.5 mr-1 ${isScanning ? 'animate-spin text-blue-600' : ''}`} />
                        {isScanning ? 'Checking...' : 'Scan Now'}
                      </button>

                      <button
                        onClick={() => handleTogglePause(w)}
                        className={`inline-flex items-center px-2.5 py-1.5 rounded-lg text-xs font-semibold border transition-colors ${
                          w.isPaused
                            ? 'bg-emerald-50 text-emerald-700 border-emerald-200 hover:bg-emerald-100'
                            : 'bg-slate-50 text-slate-700 border-slate-200 hover:bg-slate-100'
                        }`}
                        title={w.isPaused ? 'Resume checking' : 'Pause checking'}
                      >
                        {w.isPaused ? <Play className="h-3.5 w-3.5 mr-1" /> : <Pause className="h-3.5 w-3.5 mr-1" />}
                        {w.isPaused ? 'Resume' : 'Pause'}
                      </button>

                      <button
                        onClick={() => setHistoryWatch(w)}
                        className="p-1.5 text-slate-500 hover:text-slate-800 hover:bg-slate-100 rounded-lg transition-colors"
                        title="View Change History"
                      >
                        <History className="h-4 w-4" />
                      </button>

                      <button
                        onClick={() => openEditModal(w)}
                        className="p-1.5 text-slate-500 hover:text-blue-600 hover:bg-blue-50 rounded-lg transition-colors"
                        title="Edit Watch"
                      >
                        <Edit2 className="h-4 w-4" />
                      </button>

                      <button
                        onClick={() => handleDelete(w.id, w.name)}
                        className="p-1.5 text-slate-400 hover:text-red-600 hover:bg-red-50 rounded-lg transition-colors"
                        title="Delete Watch"
                      >
                        <Trash2 className="h-4 w-4" />
                      </button>
                    </div>
                  </div>
                </div>
              </div>
            );
          })}
        </div>
      )}

      {/* Add / Edit Watch Modal */}
      {modalOpen && (
        <div className="fixed inset-0 bg-slate-900/50 backdrop-blur-sm z-50 flex items-center justify-center p-4">
          <div className="bg-white rounded-2xl max-w-xl w-full p-6 shadow-xl border border-slate-200 space-y-4 max-h-[90vh] overflow-y-auto">
            <div className="flex items-center justify-between pb-3 border-b border-slate-100">
              <h3 className="text-base font-bold text-slate-900">
                {editingWatch ? 'Edit Website Watch' : 'Create New Website Watch'}
              </h3>
              <button
                onClick={() => setModalOpen(false)}
                className="text-slate-400 hover:text-slate-600"
              >
                <X className="h-5 w-5" />
              </button>
            </div>

            <form onSubmit={handleSubmit} className="space-y-4">
              <div>
                <label className="block text-xs font-semibold text-slate-700">Watch Name</label>
                <input
                  type="text"
                  required
                  value={name}
                  onChange={(e) => setName(e.target.value)}
                  placeholder="e.g. University Exam Notices"
                  className="mt-1 block w-full px-3 py-2 border border-slate-300 rounded-lg text-sm placeholder-slate-400 focus:outline-none focus:ring-2 focus:ring-blue-500 focus:border-blue-500 text-slate-900"
                />
              </div>

              <div>
                <label className="block text-xs font-semibold text-slate-700">Starting Website / Page URL</label>
                <input
                  type="url"
                  required
                  value={startingUrl}
                  onChange={(e) => setStartingUrl(e.target.value)}
                  placeholder="https://example.edu/notices"
                  className="mt-1 block w-full px-3 py-2 border border-slate-300 rounded-lg text-sm placeholder-slate-400 focus:outline-none focus:ring-2 focus:ring-blue-500 focus:border-blue-500 text-slate-900"
                />
                <p className="mt-1 text-[11px] text-slate-500">
                  Must be an accessible public URL. Notice Watch will respect robots.txt and rate limits.
                </p>
              </div>

              <div>
                <label className="block text-xs font-semibold text-slate-700">Tracking Mode</label>
                <div className="mt-1.5 grid grid-cols-2 gap-3">
                  <button
                    type="button"
                    onClick={() => setTrackingMode('SINGLE_PAGE')}
                    className={`p-3 rounded-xl border text-left transition-all ${
                      trackingMode === 'SINGLE_PAGE'
                        ? 'border-blue-600 bg-blue-50 text-blue-900 shadow-sm'
                        : 'border-slate-200 text-slate-700 hover:bg-slate-50'
                    }`}
                  >
                    <p className="font-semibold text-xs">Single Page</p>
                    <p className="text-[11px] text-slate-500 mt-0.5">Check strictly the exact URL only.</p>
                  </button>

                  <button
                    type="button"
                    onClick={() => setTrackingMode('DOMAIN')}
                    className={`p-3 rounded-xl border text-left transition-all ${
                      trackingMode === 'DOMAIN'
                        ? 'border-blue-600 bg-blue-50 text-blue-900 shadow-sm'
                        : 'border-slate-200 text-slate-700 hover:bg-slate-50'
                    }`}
                  >
                    <p className="font-semibold text-xs">Track Domain</p>
                    <p className="text-[11px] text-slate-500 mt-0.5">
                      Check linked pages strictly within this same domain (depth limit: 2).
                    </p>
                  </button>
                </div>
              </div>

              <div>
                <label className="block text-xs font-semibold text-slate-700">
                  Target Keywords or Phrases (comma-separated)
                </label>
                <textarea
                  rows={2}
                  required
                  value={keywords}
                  onChange={(e) => setKeywords(e.target.value)}
                  placeholder="internship, SDE intern, scholarship, admit card, exam"
                  className="mt-1 block w-full px-3 py-2 border border-slate-300 rounded-lg text-sm placeholder-slate-400 focus:outline-none focus:ring-2 focus:ring-blue-500 focus:border-blue-500 text-slate-900"
                />
                <p className="mt-1 text-[11px] text-slate-500">
                  Exact keywords match with word-boundaries. Phrases match exact sequences.
                </p>
              </div>

              <div>
                <label className="block text-xs font-semibold text-slate-700">
                  Optional Natural-Language Interest Description
                </label>
                <input
                  type="text"
                  value={interestDescription}
                  onChange={(e) => setInterestDescription(e.target.value)}
                  placeholder="e.g. software engineering internships for 2027 graduates in India"
                  className="mt-1 block w-full px-3 py-2 border border-slate-300 rounded-lg text-sm placeholder-slate-400 focus:outline-none focus:ring-2 focus:ring-blue-500 focus:border-blue-500 text-slate-900"
                />
                <p className="mt-1 text-[11px] text-slate-500">
                  Used for semantic relevance scoring and AI explanation when semantic matching is enabled.
                </p>
              </div>

              <div>
                <label className="block text-xs font-semibold text-slate-700">Check Frequency</label>
                <select
                  value={checkFrequency}
                  onChange={(e) => setCheckFrequency(e.target.value as any)}
                  className="mt-1 block w-full px-3 py-2 border border-slate-300 rounded-lg text-sm focus:outline-none focus:ring-2 focus:ring-blue-500 focus:border-blue-500 text-slate-900"
                >
                  <option value="HOURLY">Every hour</option>
                  <option value="SIX_HOURLY">Every 6 hours (Recommended)</option>
                  <option value="DAILY">Once daily</option>
                </select>
              </div>

              <div className="pt-3 border-t border-slate-100 flex items-center justify-end space-x-2">
                <button
                  type="button"
                  onClick={() => setModalOpen(false)}
                  className="px-4 py-2 border border-slate-300 text-slate-700 rounded-lg text-xs font-semibold hover:bg-slate-50 transition-colors"
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  disabled={submitting}
                  className="px-4 py-2 bg-blue-600 hover:bg-blue-700 text-white rounded-lg text-xs font-semibold shadow-sm transition-colors disabled:opacity-50"
                >
                  {submitting ? 'Saving...' : editingWatch ? 'Update Watch' : 'Create & Check'}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

      {/* History Log Drawer / Modal */}
      {historyWatch && (
        <div className="fixed inset-0 bg-slate-900/50 backdrop-blur-sm z-50 flex items-center justify-center p-4">
          <div className="bg-white rounded-2xl max-w-lg w-full p-6 shadow-xl border border-slate-200 space-y-4 max-h-[85vh] flex flex-col">
            <div className="flex items-center justify-between pb-3 border-b border-slate-100 shrink-0">
              <div>
                <h3 className="text-base font-bold text-slate-900">Scan & Change History</h3>
                <p className="text-xs text-slate-500">{historyWatch.name}</p>
              </div>
              <button
                onClick={() => setHistoryWatch(null)}
                className="text-slate-400 hover:text-slate-600"
              >
                <X className="h-5 w-5" />
              </button>
            </div>

            <div className="overflow-y-auto space-y-2.5 flex-1 pr-1">
              {!historyWatch.changeLogs || historyWatch.changeLogs.length === 0 ? (
                <p className="text-xs text-slate-500 text-center py-6">No previous scan history recorded yet.</p>
              ) : (
                historyWatch.changeLogs.map((log) => (
                  <div key={log.id} className="p-3 rounded-xl border border-slate-100 bg-slate-50/70 text-xs space-y-1">
                    <div className="flex items-center justify-between">
                      <span
                        className={`font-semibold px-2 py-0.5 rounded text-[10px] ${
                          log.status === 'SUCCESS'
                            ? 'bg-emerald-100 text-emerald-800'
                            : log.status === 'FAILED'
                            ? 'bg-red-100 text-red-800'
                            : 'bg-slate-200 text-slate-700'
                        }`}
                      >
                        {log.status}
                      </span>
                      <span className="text-slate-400 text-[11px]">
                        {new Date(log.createdAt).toLocaleString()}
                      </span>
                    </div>

                    <div className="flex items-center justify-between text-slate-600 pt-1">
                      <span>{log.pagesScanned} page(s) checked</span>
                      <span>{log.matchesFound} new match(es)</span>
                      <span>{log.durationMs}ms</span>
                    </div>

                    {log.errorMessage && (
                      <p className="text-red-700 font-mono text-[11px] pt-1 border-t border-slate-200/60">
                        {log.errorMessage}
                      </p>
                    )}
                  </div>
                ))
              )}
            </div>

            <div className="pt-3 border-t border-slate-100 text-right shrink-0">
              <button
                onClick={() => setHistoryWatch(null)}
                className="px-4 py-1.5 bg-slate-100 text-slate-700 hover:bg-slate-200 rounded-lg text-xs font-semibold"
              >
                Close
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
