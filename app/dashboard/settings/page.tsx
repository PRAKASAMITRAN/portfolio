'use client';

import React, { useEffect, useState } from 'react';
import {
  Bell,
  Mail,
  Moon,
  Sparkles,
  Save,
  CheckCircle2,
  Shield,
  Smartphone,
  Sliders,
  Globe,
  Clock,
} from 'lucide-react';

const COMMON_TIMEZONES = [
  'UTC',
  'America/New_York',
  'America/Chicago',
  'America/Denver',
  'America/Los_Angeles',
  'Europe/London',
  'Europe/Berlin',
  'Europe/Paris',
  'Asia/Kolkata',
  'Asia/Singapore',
  'Asia/Tokyo',
  'Australia/Sydney',
];

export default function SettingsPage() {
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [saveSuccess, setSaveSuccess] = useState(false);
  const [error, setError] = useState<string | null>(null);

  // Profile
  const [name, setName] = useState('');
  const [email, setEmail] = useState('');

  // Notification Preferences
  const [inAppEnabled, setInAppEnabled] = useState(true);
  const [emailEnabled, setEmailEnabled] = useState(true);
  const [pushEnabled, setPushEnabled] = useState(false);
  const [digestMode, setDigestMode] = useState<'IMMEDIATE' | 'DAILY_DIGEST'>('IMMEDIATE');

  // Quiet Hours
  const [quietHoursEnabled, setQuietHoursEnabled] = useState(false);
  const [quietHoursStart, setQuietHoursStart] = useState('22:00');
  const [quietHoursEnd, setQuietHoursEnd] = useState('08:00');
  const [quietHoursTimezone, setQuietHoursTimezone] = useState('UTC');

  // AI & Semantic
  const [semanticMatchingEnabled, setSemanticMatchingEnabled] = useState(false);
  const [minRelevanceScore, setMinRelevanceScore] = useState(0.7);

  const [pushStatus, setPushStatus] = useState<string | null>(null);

  const loadSettings = async () => {
    try {
      const res = await fetch('/api/settings', { cache: 'no-store' });
      const data = await res.json();

      if (data.user) {
        setName(data.user.name || '');
        setEmail(data.user.email || '');
      }

      if (data.preferences) {
        setInAppEnabled(data.preferences.inAppEnabled ?? true);
        setEmailEnabled(data.preferences.emailEnabled ?? true);
        setPushEnabled(data.preferences.pushEnabled ?? false);
        setDigestMode(data.preferences.digestMode || 'IMMEDIATE');
        setQuietHoursEnabled(data.preferences.quietHoursEnabled ?? false);
        setQuietHoursStart(data.preferences.quietHoursStart || '22:00');
        setQuietHoursEnd(data.preferences.quietHoursEnd || '08:00');
        setQuietHoursTimezone(data.preferences.quietHoursTimezone || 'UTC');
        setSemanticMatchingEnabled(data.preferences.semanticMatchingEnabled ?? false);
        setMinRelevanceScore(data.preferences.minRelevanceScore ?? 0.7);
      }
    } catch (err) {
      console.error('Failed to load settings:', err);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    loadSettings();
  }, []);

  const handleSave = async (e: React.FormEvent) => {
    e.preventDefault();
    setSaving(true);
    setError(null);
    setSaveSuccess(false);

    try {
      const res = await fetch('/api/settings', {
        method: 'PUT',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          name,
          inAppEnabled,
          emailEnabled,
          pushEnabled,
          digestMode,
          quietHoursEnabled,
          quietHoursStart,
          quietHoursEnd,
          quietHoursTimezone,
          semanticMatchingEnabled,
          minRelevanceScore,
        }),
      });

      if (!res.ok) throw new Error('Failed to update settings');

      setSaveSuccess(true);
      setTimeout(() => setSaveSuccess(false), 4000);
    } catch (err: unknown) {
      const error = err as Error;
      setError(error.message);
    } finally {
      setSaving(false);
    }
  };

  const requestBrowserPush = async () => {
    if (!('Notification' in window)) {
      setPushStatus('Browser does not support notifications.');
      return;
    }

    const permission = await Notification.requestPermission();
    if (permission === 'granted') {
      setPushEnabled(true);
      setPushStatus('Browser push notifications enabled successfully!');
      new Notification('Notice Watch', {
        body: 'Push notifications are active for opportunity alerts.',
      });
    } else {
      setPushStatus('Notification permission was denied in browser.');
    }
    setTimeout(() => setPushStatus(null), 4000);
  };

  if (loading) {
    return (
      <div className="space-y-4 animate-pulse">
        <div className="h-8 bg-slate-200 rounded w-1/4"></div>
        <div className="h-64 bg-slate-200 rounded-2xl"></div>
      </div>
    );
  }

  return (
    <div className="max-w-4xl space-y-6">
      {/* Top Header */}
      <div>
        <h1 className="text-xl sm:text-2xl font-bold text-slate-900 tracking-tight">Settings & Notification Preferences</h1>
        <p className="text-xs sm:text-sm text-slate-500 mt-1">
          Control how and when opportunity alerts reach you, configure quiet hours, and manage semantic matching.
        </p>
      </div>

      {saveSuccess && (
        <div className="p-4 bg-emerald-50 border border-emerald-200 text-emerald-800 rounded-2xl text-xs font-semibold flex items-center space-x-2 animate-fadeIn">
          <CheckCircle2 className="h-4 w-4 text-emerald-600 shrink-0" />
          <span>Your notification preferences and quiet hours have been saved successfully!</span>
        </div>
      )}

      {error && (
        <div className="p-4 bg-red-50 border border-red-200 text-red-800 rounded-2xl text-xs font-semibold">
          {error}
        </div>
      )}

      <form onSubmit={handleSave} className="space-y-6">
        {/* Profile Card */}
        <div className="bg-white p-6 rounded-2xl border border-slate-200 shadow-sm space-y-4">
          <h3 className="text-base font-bold text-slate-900 flex items-center">
            <Shield className="h-4 w-4 mr-2 text-blue-600" />
            User Profile
          </h3>

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            <div>
              <label className="block text-xs font-semibold text-slate-700">Display Name</label>
              <input
                type="text"
                required
                value={name}
                onChange={(e) => setName(e.target.value)}
                className="mt-1 block w-full px-3 py-2 border border-slate-300 rounded-lg text-sm text-slate-900 focus:outline-none focus:ring-2 focus:ring-blue-500"
              />
            </div>

            <div>
              <label className="block text-xs font-semibold text-slate-700">Email Address (Private)</label>
              <input
                type="email"
                disabled
                value={email}
                className="mt-1 block w-full px-3 py-2 border border-slate-200 bg-slate-50 rounded-lg text-sm text-slate-500 cursor-not-allowed"
              />
              <span className="text-[10px] text-slate-400 mt-0.5 block">Used for sending matched notice notifications.</span>
            </div>
          </div>
        </div>

        {/* Delivery Channels Card */}
        <div className="bg-white p-6 rounded-2xl border border-slate-200 shadow-sm space-y-4">
          <h3 className="text-base font-bold text-slate-900 flex items-center">
            <Bell className="h-4 w-4 mr-2 text-blue-600" />
            Notification Channels
          </h3>

          <div className="space-y-3">
            {/* In-App */}
            <div className="flex items-center justify-between p-3.5 rounded-xl border border-slate-100 bg-slate-50/50">
              <div className="flex items-start space-x-3">
                <Bell className="h-5 w-5 text-slate-600 mt-0.5" />
                <div>
                  <p className="font-semibold text-xs text-slate-900">In-App Notifications</p>
                  <p className="text-[11px] text-slate-500">Show unread badges and alerts stream in your dashboard.</p>
                </div>
              </div>
              <input
                type="checkbox"
                checked={inAppEnabled}
                onChange={(e) => setInAppEnabled(e.target.checked)}
                className="h-4 w-4 text-blue-600 rounded border-slate-300 focus:ring-blue-500 cursor-pointer"
              />
            </div>

            {/* Email */}
            <div className="flex items-center justify-between p-3.5 rounded-xl border border-slate-100 bg-slate-50/50">
              <div className="flex items-start space-x-3">
                <Mail className="h-5 w-5 text-slate-600 mt-0.5" />
                <div>
                  <p className="font-semibold text-xs text-slate-900">Email Notifications</p>
                  <p className="text-[11px] text-slate-500">Send matched notice details and direct source links to {email}.</p>
                </div>
              </div>
              <input
                type="checkbox"
                checked={emailEnabled}
                onChange={(e) => setEmailEnabled(e.target.checked)}
                className="h-4 w-4 text-blue-600 rounded border-slate-300 focus:ring-blue-500 cursor-pointer"
              />
            </div>

            {/* Browser Push */}
            <div className="flex items-center justify-between p-3.5 rounded-xl border border-slate-100 bg-slate-50/50">
              <div className="flex items-start space-x-3">
                <Smartphone className="h-5 w-5 text-slate-600 mt-0.5" />
                <div>
                  <p className="font-semibold text-xs text-slate-900">Browser Web Push Notifications</p>
                  <p className="text-[11px] text-slate-500">Receive desktop alerts when new notices appear while active.</p>
                  {pushStatus && <p className="text-[11px] text-blue-600 font-semibold mt-1">{pushStatus}</p>}
                </div>
              </div>
              <div className="flex items-center space-x-2">
                <button
                  type="button"
                  onClick={requestBrowserPush}
                  className="px-2.5 py-1 text-[11px] border border-slate-300 hover:bg-slate-100 rounded-lg font-medium text-slate-700"
                >
                  Test Browser Push
                </button>
                <input
                  type="checkbox"
                  checked={pushEnabled}
                  onChange={(e) => setPushEnabled(e.target.checked)}
                  className="h-4 w-4 text-blue-600 rounded border-slate-300 focus:ring-blue-500 cursor-pointer"
                />
              </div>
            </div>
          </div>

          {/* Delivery Mode: Immediate vs Daily Digest */}
          <div className="pt-2">
            <label className="block text-xs font-semibold text-slate-700 mb-2">Delivery Timing</label>
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
              <button
                type="button"
                onClick={() => setDigestMode('IMMEDIATE')}
                className={`p-3 rounded-xl border text-left transition-all ${
                  digestMode === 'IMMEDIATE'
                    ? 'border-blue-600 bg-blue-50 text-blue-900 shadow-sm'
                    : 'border-slate-200 text-slate-700 hover:bg-slate-50'
                }`}
              >
                <p className="font-semibold text-xs">Immediate Alerts</p>
                <p className="text-[11px] text-slate-500 mt-0.5">Send alert notification as soon as notice is detected.</p>
              </button>

              <button
                type="button"
                onClick={() => setDigestMode('DAILY_DIGEST')}
                className={`p-3 rounded-xl border text-left transition-all ${
                  digestMode === 'DAILY_DIGEST'
                    ? 'border-blue-600 bg-blue-50 text-blue-900 shadow-sm'
                    : 'border-slate-200 text-slate-700 hover:bg-slate-50'
                }`}
              >
                <p className="font-semibold text-xs">Daily Digest Mode</p>
                <p className="text-[11px] text-slate-500 mt-0.5">Aggregate notices and receive one morning summary email.</p>
              </button>
            </div>
          </div>
        </div>

        {/* Quiet Hours Card */}
        <div className="bg-white p-6 rounded-2xl border border-slate-200 shadow-sm space-y-4">
          <div className="flex items-center justify-between">
            <h3 className="text-base font-bold text-slate-900 flex items-center">
              <Moon className="h-4 w-4 mr-2 text-indigo-600" />
              Quiet Hours
            </h3>
            <label className="flex items-center space-x-2 cursor-pointer">
              <input
                type="checkbox"
                checked={quietHoursEnabled}
                onChange={(e) => setQuietHoursEnabled(e.target.checked)}
                className="h-4 w-4 text-indigo-600 rounded border-slate-300 focus:ring-indigo-500"
              />
              <span className="text-xs font-semibold text-slate-700">Enable Quiet Hours</span>
            </label>
          </div>

          <p className="text-xs text-slate-500">
            During quiet hours, background checks continue, but emails and push notifications are held until morning to prevent disturbances.
          </p>

          <div
            className={`grid grid-cols-1 sm:grid-cols-3 gap-3 p-4 rounded-xl border transition-all ${
              quietHoursEnabled ? 'border-indigo-100 bg-indigo-50/40' : 'border-slate-100 bg-slate-50 opacity-60'
            }`}
          >
            <div>
              <label className="block text-[11px] font-semibold text-slate-700">Start Time (Bedtime)</label>
              <input
                type="time"
                disabled={!quietHoursEnabled}
                value={quietHoursStart}
                onChange={(e) => setQuietHoursStart(e.target.value)}
                className="mt-1 block w-full px-3 py-1.5 border border-slate-300 rounded-lg text-xs text-slate-900 focus:outline-none focus:ring-2 focus:ring-indigo-500 bg-white disabled:bg-slate-100"
              />
            </div>

            <div>
              <label className="block text-[11px] font-semibold text-slate-700">End Time (Morning)</label>
              <input
                type="time"
                disabled={!quietHoursEnabled}
                value={quietHoursEnd}
                onChange={(e) => setQuietHoursEnd(e.target.value)}
                className="mt-1 block w-full px-3 py-1.5 border border-slate-300 rounded-lg text-xs text-slate-900 focus:outline-none focus:ring-2 focus:ring-indigo-500 bg-white disabled:bg-slate-100"
              />
            </div>

            <div>
              <label className="block text-[11px] font-semibold text-slate-700">Your Timezone</label>
              <select
                disabled={!quietHoursEnabled}
                value={quietHoursTimezone}
                onChange={(e) => setQuietHoursTimezone(e.target.value)}
                className="mt-1 block w-full px-3 py-1.5 border border-slate-300 rounded-lg text-xs text-slate-900 focus:outline-none focus:ring-2 focus:ring-indigo-500 bg-white disabled:bg-slate-100"
              >
                {COMMON_TIMEZONES.map((tz) => (
                  <option key={tz} value={tz}>
                    {tz}
                  </option>
                ))}
              </select>
            </div>
          </div>
        </div>

        {/* Semantic Matching & AI Enhancement Card */}
        <div className="bg-white p-6 rounded-2xl border border-slate-200 shadow-sm space-y-4">
          <div className="flex items-center justify-between">
            <h3 className="text-base font-bold text-slate-900 flex items-center">
              <Sparkles className="h-4 w-4 mr-2 text-purple-600" />
              Semantic Matching & AI Relevance
            </h3>
            <label className="flex items-center space-x-2 cursor-pointer">
              <input
                type="checkbox"
                checked={semanticMatchingEnabled}
                onChange={(e) => setSemanticMatchingEnabled(e.target.checked)}
                className="h-4 w-4 text-purple-600 rounded border-slate-300 focus:ring-purple-500"
              />
              <span className="text-xs font-semibold text-slate-700">Enable Semantic Matching</span>
            </label>
          </div>

          <p className="text-xs text-slate-500 leading-relaxed">
            When enabled, Notice Watch matches synonyms and related phrases (e.g. tracking &quot;software internship&quot; will also catch &quot;SDE Intern&quot; or &quot;SWE Intern&quot;) strictly on the source pages you added.
          </p>

          <div
            className={`p-4 rounded-xl border space-y-3 transition-all ${
              semanticMatchingEnabled ? 'border-purple-100 bg-purple-50/40' : 'border-slate-100 bg-slate-50 opacity-60'
            }`}
          >
            <div>
              <div className="flex items-center justify-between text-xs font-semibold text-slate-700 mb-1">
                <span>Minimum Relevance Score Threshold</span>
                <span className="text-purple-700 font-bold">{Math.round(minRelevanceScore * 100)}%</span>
              </div>
              <input
                type="range"
                min="0.5"
                max="0.95"
                step="0.05"
                disabled={!semanticMatchingEnabled}
                value={minRelevanceScore}
                onChange={(e) => setMinRelevanceScore(parseFloat(e.target.value))}
                className="w-full h-1.5 bg-slate-200 rounded-lg appearance-none cursor-pointer accent-purple-600"
              />
              <div className="flex justify-between text-[10px] text-slate-400 mt-1">
                <span>50% (Broader)</span>
                <span>70% (Balanced)</span>
                <span>95% (Strict)</span>
              </div>
            </div>

            <div className="text-[11px] text-purple-900/80 bg-white/70 p-2.5 rounded-lg border border-purple-100 flex items-start space-x-1.5">
              <Sparkles className="h-3.5 w-3.5 text-purple-600 shrink-0 mt-0.5" />
              <span>
                <strong>Optional AI key:</strong> If <code>GEMINI_API_KEY</code> is configured in <code>.env</code>, AI generates structured opportunity summaries. If no key is set, built-in heuristic synonym mapping runs flawlessly!
              </span>
            </div>
          </div>
        </div>

        {/* Save Actions Button */}
        <div className="flex justify-end pt-2">
          <button
            type="submit"
            disabled={saving}
            className="inline-flex items-center px-6 py-2.5 bg-blue-600 hover:bg-blue-700 text-white rounded-xl text-sm font-semibold shadow-sm transition-colors disabled:opacity-50"
          >
            <Save className="h-4 w-4 mr-2" />
            {saving ? 'Saving preferences...' : 'Save Preferences'}
          </button>
        </div>
      </form>
    </div>
  );
}
