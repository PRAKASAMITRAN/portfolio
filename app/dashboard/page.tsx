'use client';

import React, { useEffect, useState } from 'react';
import Link from 'next/link';
import {
  Globe,
  Bell,
  Clock,
  Calendar,
  ArrowRight,
  ExternalLink,
  ShieldCheck,
  CheckCircle2,
  Bookmark,
  Sparkles,
  AlertTriangle,
  Play,
  Pause,
  RefreshCw,
} from 'lucide-react';

interface OverviewMetrics {
  activeWatches: number;
  totalWatches: number;
  unreadAlerts: number;
  alertsThisWeek: number;
  upcomingDeadlines: number;
}

interface AlertItem {
  id: string;
  title: string;
  sourceUrl: string;
  matchedKeyword: string;
  relevanceReason: string;
  relevanceScore: number;
  matchType: string;
  excerpt: string;
  detectedDate: string;
  deadlineDate?: string | null;
  isRead: boolean;
  status: string;
  watch: { name: string };
  structuredData?: string | null;
}

interface WatchItem {
  id: string;
  name: string;
  startingUrl: string;
  trackingMode: string;
  keywords: string;
  isPaused: boolean;
  lastCheckedAt?: string | null;
  nextCheckAt?: string | null;
  lastError?: string | null;
  alertsCount: number;
}

export default function DashboardOverviewPage() {
  const [metrics, setMetrics] = useState<OverviewMetrics>({
    activeWatches: 0,
    totalWatches: 0,
    unreadAlerts: 0,
    alertsThisWeek: 0,
    upcomingDeadlines: 0,
  });
  const [recentAlerts, setRecentAlerts] = useState<AlertItem[]>([]);
  const [watches, setWatches] = useState<WatchItem[]>([]);
  const [loading, setLoading] = useState(true);
  const [scanningWatchId, setScanningWatchId] = useState<string | null>(null);
  const [actionMessage, setActionMessage] = useState<string | null>(null);

  const loadData = async () => {
    try {
      const [alertsRes, watchesRes] = await Promise.all([
        fetch('/api/alerts?limit=6', { cache: 'no-store' }),
        fetch('/api/watches', { cache: 'no-store' }),
      ]);

      const alertsData = await alertsRes.json();
      const watchesData = await watchesRes.json();

      const alertsList: AlertItem[] = alertsData.alerts || [];
      const watchesList: WatchItem[] = watchesData.watches || [];

      setRecentAlerts(alertsList);
      setWatches(watchesList);

      const oneWeekAgo = new Date(Date.now() - 7 * 24 * 60 * 60 * 1000);
      const alertsThisWeekCount = alertsList.filter(
        (a) => new Date(a.detectedDate) >= oneWeekAgo
      ).length;

      const upcomingDeadlinesCount = alertsList.filter(
        (a) => a.deadlineDate && new Date(a.deadlineDate) >= new Date()
      ).length;

      setMetrics({
        activeWatches: watchesList.filter((w) => !w.isPaused).length,
        totalWatches: watchesList.length,
        unreadAlerts: alertsData.pagination?.unreadCount || 0,
        alertsThisWeek: alertsThisWeekCount,
        upcomingDeadlines: upcomingDeadlinesCount,
      });
    } catch (err) {
      console.error('Failed to load overview data:', err);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    loadData();
  }, []);

  const handleScanWatch = async (watchId: string) => {
    setScanningWatchId(watchId);
    setActionMessage(null);
    try {
      const res = await fetch(`/api/watches/${watchId}/scan`, { method: 'POST' });
      const data = await res.json();
      if (res.ok) {
        setActionMessage(data.message || 'Scan completed');
        await loadData();
      } else {
        setActionMessage(`Error: ${data.error}`);
      }
    } catch {
      setActionMessage('Failed to trigger scan');
    } finally {
      setScanningWatchId(null);
      setTimeout(() => setActionMessage(null), 4000);
    }
  };

  const handleAlertStatus = async (alertId: string, status: string) => {
    try {
      await fetch(`/api/alerts/${alertId}`, {
        method: 'PATCH',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ status, isRead: true }),
      });
      await loadData();
    } catch (err) {
      console.error('Failed to update alert:', err);
    }
  };

  if (loading) {
    return (
      <div className="space-y-6 animate-pulse">
        <div className="h-8 bg-slate-200 rounded w-1/4"></div>
        <div className="grid grid-cols-1 md:grid-cols-4 gap-4">
          {[1, 2, 3, 4].map((i) => (
            <div key={i} className="h-24 bg-slate-200 rounded-xl"></div>
          ))}
        </div>
      </div>
    );
  }

  return (
    <div className="space-y-6">
      {/* Scope Rule Guarantee Banner */}
      <div className="bg-gradient-to-r from-blue-900 to-indigo-900 rounded-2xl p-5 text-white shadow-sm flex flex-col sm:flex-row items-start sm:items-center justify-between gap-4">
        <div className="flex items-start space-x-3.5">
          <div className="p-2 bg-blue-500/20 border border-blue-400/30 rounded-xl shrink-0 mt-0.5">
            <ShieldCheck className="h-6 w-6 text-blue-300" />
          </div>
          <div>
            <h2 className="font-semibold text-base sm:text-lg">Zero-Spam, Strictly Confined Crawling</h2>
            <p className="text-xs sm:text-sm text-blue-200 mt-0.5 max-w-2xl leading-relaxed">
              Notice Watch <strong>never searches the whole internet</strong>. Your watches run strictly on the specific URLs or
              domains you explicitly provide, respecting robots.txt, crawl delays, and quiet hours.
            </p>
          </div>
        </div>
        <Link
          href="/dashboard/watches"
          className="shrink-0 bg-white text-blue-900 hover:bg-blue-50 px-4 py-2 rounded-lg font-semibold text-xs shadow-sm transition-colors"
        >
          Add New Watch &rarr;
        </Link>
      </div>

      {actionMessage && (
        <div className="p-3 bg-emerald-50 border border-emerald-200 text-emerald-800 rounded-xl text-xs font-medium flex items-center justify-between">
          <span>{actionMessage}</span>
          <button onClick={() => setActionMessage(null)} className="text-emerald-600 hover:underline">
            Dismiss
          </button>
        </div>
      )}

      {/* Metric Cards */}
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
        <div className="bg-white p-5 rounded-2xl border border-slate-200 shadow-sm flex items-center justify-between">
          <div>
            <p className="text-xs font-medium text-slate-500">Active Watches</p>
            <div className="flex items-baseline space-x-1.5 mt-1">
              <span className="text-2xl font-bold text-slate-900">{metrics.activeWatches}</span>
              <span className="text-xs text-slate-400">of {metrics.totalWatches} total</span>
            </div>
          </div>
          <div className="w-10 h-10 rounded-xl bg-blue-50 text-blue-600 flex items-center justify-center">
            <Globe className="h-5 w-5" />
          </div>
        </div>

        <div className="bg-white p-5 rounded-2xl border border-slate-200 shadow-sm flex items-center justify-between">
          <div>
            <p className="text-xs font-medium text-slate-500">Unread Alerts</p>
            <div className="flex items-baseline space-x-1.5 mt-1">
              <span className="text-2xl font-bold text-slate-900">{metrics.unreadAlerts}</span>
              {metrics.unreadAlerts > 0 && (
                <span className="text-xs font-semibold text-red-500 bg-red-50 px-1.5 py-0.5 rounded">Action needed</span>
              )}
            </div>
          </div>
          <div className="w-10 h-10 rounded-xl bg-red-50 text-red-600 flex items-center justify-center">
            <Bell className="h-5 w-5" />
          </div>
        </div>

        <div className="bg-white p-5 rounded-2xl border border-slate-200 shadow-sm flex items-center justify-between">
          <div>
            <p className="text-xs font-medium text-slate-500">Alerts This Week</p>
            <div className="flex items-baseline space-x-1.5 mt-1">
              <span className="text-2xl font-bold text-slate-900">{metrics.alertsThisWeek}</span>
              <span className="text-xs text-emerald-600 font-medium">New notices</span>
            </div>
          </div>
          <div className="w-10 h-10 rounded-xl bg-emerald-50 text-emerald-600 flex items-center justify-center">
            <Clock className="h-5 w-5" />
          </div>
        </div>

        <div className="bg-white p-5 rounded-2xl border border-slate-200 shadow-sm flex items-center justify-between">
          <div>
            <p className="text-xs font-medium text-slate-500">Upcoming Deadlines</p>
            <div className="flex items-baseline space-x-1.5 mt-1">
              <span className="text-2xl font-bold text-slate-900">{metrics.upcomingDeadlines}</span>
              <span className="text-xs text-amber-600 font-medium">Tracked</span>
            </div>
          </div>
          <div className="w-10 h-10 rounded-xl bg-amber-50 text-amber-600 flex items-center justify-center">
            <Calendar className="h-5 w-5" />
          </div>
        </div>
      </div>

      {/* Main Grid: Recent Alerts & Monitored Watches */}
      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        {/* Left Column: Recent Alerts (2 cols) */}
        <div className="lg:col-span-2 space-y-4">
          <div className="flex items-center justify-between">
            <h3 className="text-base font-bold text-slate-900 flex items-center">
              <Bell className="h-4 w-4 mr-2 text-blue-600" />
              Recent Opportunity Alerts
            </h3>
            <Link
              href="/dashboard/alerts"
              className="text-xs font-semibold text-blue-600 hover:text-blue-700 flex items-center"
            >
              View all alerts &rarr;
            </Link>
          </div>

          {recentAlerts.length === 0 ? (
            <div className="bg-white p-8 rounded-2xl border border-slate-200 text-center space-y-3">
              <div className="w-12 h-12 bg-slate-100 rounded-full flex items-center justify-center mx-auto text-slate-400">
                <Bell className="h-6 w-6" />
              </div>
              <h4 className="font-semibold text-slate-800 text-sm">No alerts detected yet</h4>
              <p className="text-xs text-slate-500 max-w-sm mx-auto">
                Once your monitored websites publish notices matching your keywords or semantically relevant terms, they will appear here.
              </p>
              <Link
                href="/dashboard/demo-sources"
                className="inline-flex items-center text-xs font-semibold text-blue-600 hover:underline pt-2"
              >
                <Sparkles className="h-3.5 w-3.5 mr-1" />
                Test detection using the interactive mock portal &rarr;
              </Link>
            </div>
          ) : (
            <div className="space-y-3">
              {recentAlerts.map((alert) => {
                let parsedStruct: Record<string, string> = {};
                try {
                  if (alert.structuredData) parsedStruct = JSON.parse(alert.structuredData);
                } catch {}

                return (
                  <div
                    key={alert.id}
                    className={`bg-white p-5 rounded-2xl border transition-all ${
                      !alert.isRead ? 'border-blue-300 shadow-sm bg-blue-50/20' : 'border-slate-200'
                    }`}
                  >
                    <div className="flex items-start justify-between gap-3">
                      <div>
                        <div className="flex flex-wrap items-center gap-2 mb-1">
                          <span className="text-[11px] font-semibold bg-slate-100 text-slate-700 px-2 py-0.5 rounded-full">
                            {alert.watch.name}
                          </span>
                          <span
                            className={`text-[11px] font-semibold px-2 py-0.5 rounded-full flex items-center ${
                              alert.matchType === 'KEYWORD'
                                ? 'bg-emerald-100 text-emerald-800'
                                : 'bg-purple-100 text-purple-800'
                            }`}
                          >
                            {alert.matchType === 'KEYWORD' ? (
                              `Keyword: "${alert.matchedKeyword}"`
                            ) : (
                              <>
                                <Sparkles className="h-2.5 w-2.5 mr-1" />
                                {alert.matchedKeyword}
                              </>
                            )}
                          </span>
                          {!alert.isRead && (
                            <span className="text-[10px] font-bold bg-blue-600 text-white px-1.5 py-0.5 rounded">
                              NEW
                            </span>
                          )}
                        </div>

                        <h4 className="font-semibold text-slate-900 text-sm">{alert.title}</h4>
                      </div>

                      {alert.deadlineDate && (
                        <div className="text-right shrink-0">
                          <span className="text-[10px] font-bold text-red-600 bg-red-50 border border-red-200 px-2 py-1 rounded-md block">
                            Deadline: {new Date(alert.deadlineDate).toLocaleDateString()}
                          </span>
                        </div>
                      )}
                    </div>

                    <p className="text-xs text-slate-600 italic mt-2 bg-slate-50 p-2.5 rounded-lg border border-slate-100">
                      &quot;{alert.excerpt.slice(0, 180)}...&quot;
                    </p>

                    {parsedStruct.aiExplanation && (
                      <p className="text-[11px] text-purple-800 bg-purple-50/70 p-2 rounded-md mt-2 border border-purple-100 flex items-start space-x-1.5">
                        <Sparkles className="h-3.5 w-3.5 shrink-0 mt-0.5 text-purple-600" />
                        <span>{parsedStruct.aiExplanation}</span>
                      </p>
                    )}

                    <div className="flex flex-wrap items-center justify-between gap-2 mt-3 pt-3 border-t border-slate-100 text-xs">
                      <div className="flex items-center space-x-2">
                        <a
                          href={alert.sourceUrl}
                          target="_blank"
                          rel="noopener noreferrer"
                          className="inline-flex items-center text-blue-600 hover:text-blue-800 font-semibold"
                        >
                          Open Original Source <ExternalLink className="h-3 w-3 ml-1" />
                        </a>
                      </div>

                      <div className="flex items-center space-x-2">
                        {alert.status !== 'SAVED' && (
                          <button
                            onClick={() => handleAlertStatus(alert.id, 'SAVED')}
                            className="inline-flex items-center px-2.5 py-1 text-slate-700 bg-slate-100 hover:bg-slate-200 rounded-md font-medium text-xs transition-colors"
                          >
                            <Bookmark className="h-3 w-3 mr-1" /> Save
                          </button>
                        )}
                        {alert.status !== 'APPLIED' && (
                          <button
                            onClick={() => handleAlertStatus(alert.id, 'APPLIED')}
                            className="inline-flex items-center px-2.5 py-1 text-emerald-700 bg-emerald-50 hover:bg-emerald-100 rounded-md font-medium text-xs transition-colors"
                          >
                            <CheckCircle2 className="h-3 w-3 mr-1" /> Mark Applied
                          </button>
                        )}
                        <button
                          onClick={() => handleAlertStatus(alert.id, 'DISMISSED')}
                          className="text-slate-400 hover:text-slate-600 text-xs px-2 py-1"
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
        </div>

        {/* Right Column: Monitored Watches Summary & Quick Scan */}
        <div className="space-y-4">
          <div className="flex items-center justify-between">
            <h3 className="text-base font-bold text-slate-900 flex items-center">
              <Globe className="h-4 w-4 mr-2 text-blue-600" />
              Website Watches
            </h3>
            <Link
              href="/dashboard/watches"
              className="text-xs font-semibold text-blue-600 hover:text-blue-700"
            >
              Manage &rarr;
            </Link>
          </div>

          <div className="bg-white rounded-2xl border border-slate-200 p-4 space-y-3">
            {watches.length === 0 ? (
              <div className="text-center py-6 text-slate-500 text-xs">
                No website watches added yet.
                <div className="mt-2">
                  <Link
                    href="/dashboard/watches"
                    className="text-blue-600 font-semibold hover:underline"
                  >
                    Create your first watch &rarr;
                  </Link>
                </div>
              </div>
            ) : (
              watches.map((w) => (
                <div
                  key={w.id}
                  className="p-3 rounded-xl border border-slate-100 bg-slate-50/50 hover:bg-slate-50 transition-colors"
                >
                  <div className="flex items-start justify-between">
                    <div>
                      <h5 className="font-semibold text-slate-900 text-xs">{w.name}</h5>
                      <span className="text-[11px] text-slate-500 block truncate max-w-[180px]">
                        {w.startingUrl}
                      </span>
                    </div>
                    <span
                      className={`text-[10px] font-bold px-2 py-0.5 rounded-full ${
                        w.isPaused
                          ? 'bg-amber-100 text-amber-800'
                          : 'bg-emerald-100 text-emerald-800'
                      }`}
                    >
                      {w.isPaused ? 'Paused' : 'Active'}
                    </span>
                  </div>

                  <div className="mt-2 flex items-center justify-between pt-2 border-t border-slate-200/60 text-[11px]">
                    <span className="text-slate-400">
                      {w.alertsCount} alert{w.alertsCount === 1 ? '' : 's'}
                    </span>
                    <button
                      onClick={() => handleScanWatch(w.id)}
                      disabled={scanningWatchId === w.id}
                      className="inline-flex items-center text-blue-600 hover:text-blue-800 font-semibold"
                    >
                      <RefreshCw
                        className={`h-3 w-3 mr-1 ${
                          scanningWatchId === w.id ? 'animate-spin' : ''
                        }`}
                      />
                      {scanningWatchId === w.id ? 'Checking...' : 'Check now'}
                    </button>
                  </div>
                </div>
              ))
            )}
          </div>

          {/* Polite Crawler Explainer Card */}
          <div className="bg-slate-100 rounded-2xl p-4 border border-slate-200 text-xs text-slate-600 space-y-2">
            <h5 className="font-semibold text-slate-800 flex items-center">
              <ShieldCheck className="h-4 w-4 mr-1 text-emerald-600" />
              Monitoring Integrity
            </h5>
            <p className="leading-relaxed">
              We coordinate page checks so each public page is fetched at most once per interval even if multiple users monitor it, preventing server load.
            </p>
            <Link
              href="/bot"
              target="_blank"
              className="text-blue-600 font-semibold hover:underline inline-block pt-1"
            >
              Read our public crawler policy &rarr;
            </Link>
          </div>
        </div>
      </div>
    </div>
  );
}
