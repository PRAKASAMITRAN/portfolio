'use client';

import React, { useState } from 'react';
import Link from 'next/link';
import {
  Sparkles,
  ExternalLink,
  PlusCircle,
  RefreshCw,
  CheckCircle2,
  Globe,
  ShieldCheck,
  Send,
  Eye,
} from 'lucide-react';

export default function DemoSourcesPage() {
  const [site, setSite] = useState<'university' | 'techcareers'>('university');
  const [title, setTitle] = useState('');
  const [content, setContent] = useState('');
  const [publishing, setPublishing] = useState(false);
  const [publishMessage, setPublishMessage] = useState<string | null>(null);
  const [scanning, setScanning] = useState(false);
  const [scanResult, setScanResult] = useState<string | null>(null);

  const handlePublish = async (e: React.FormEvent) => {
    e.preventDefault();
    setPublishing(true);
    setPublishMessage(null);
    setScanResult(null);

    try {
      const res = await fetch('/api/demo-sources', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ site, title, content }),
      });

      const data = await res.json();
      if (!res.ok) throw new Error(data.error || 'Failed to publish');

      setPublishMessage(`Published! Notice is now live on the public mock ${site} portal.`);
      setTitle('');
      setContent('');
    } catch (err: unknown) {
      const error = err as Error;
      setPublishMessage(`Error: ${error.message}`);
    } finally {
      setPublishing(false);
    }
  };

  const handleScanAll = async () => {
    setScanning(true);
    setScanResult(null);
    try {
      const res = await fetch('/api/worker/run', { method: 'POST' });
      const data = await res.json();
      if (res.ok) {
        setScanResult(`Crawler checked ${data.watchesProcessed} watches. Check Alerts page to view any new matches!`);
      } else {
        setScanResult(`Scan error: ${data.error}`);
      }
    } catch {
      setScanResult('Failed to run scan');
    } finally {
      setScanning(false);
    }
  };

  const loadPreset = (preset: 'internship' | 'scholarship' | 'exam') => {
    if (preset === 'internship') {
      setSite('techcareers');
      setTitle('Machine Learning & AI Engineering Internship - Summer 2027');
      setContent(
        'Nexus Labs invites undergraduate and graduate students to apply for our AI Research and Engineering Internship (SDE Intern). Stipend: $2,000/month. Location: Remote / India. Deadline: December 30, 2026. Qualifications: Knowledge of Python, PyTorch, and algorithms.'
      );
    } else if (preset === 'scholarship') {
      setSite('university');
      setTitle('Global Excellence Scholarship and Women in Tech Fellowship 2026-2027');
      setContent(
        'Applications are now open for the Global Excellence Scholarship. Award: $6,000 tuition grant and laptop allowance. Eligibility: Undergraduate STEM students with CGPA >= 8.0. Apply before January 15, 2027.'
      );
    } else {
      setSite('university');
      setTitle('Special Supplementary Examination Notification & Hall Ticket Distribution');
      setContent(
        'All engineering candidates are notified that supplementary examination registration commences today. Exam dates: January 5 to 12, 2027. Download admit cards from university bulletin.'
      );
    }
  };

  return (
    <div className="space-y-6 max-w-4xl">
      {/* Top Header */}
      <div>
        <div className="flex items-center space-x-2">
          <span className="p-1 bg-purple-100 text-purple-700 rounded-lg">
            <Sparkles className="h-5 w-5" />
          </span>
          <h1 className="text-xl sm:text-2xl font-bold text-slate-900 tracking-tight">
            Interactive Mock Opportunity Portals
          </h1>
        </div>
        <p className="text-xs sm:text-sm text-slate-500 mt-1">
          Test realistic crawling, deduplication, keyword matching, and alert generation safely without touching external websites.
        </p>
      </div>

      {/* Mock Portals Cards */}
      <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
        {/* University Portal Card */}
        <div className="bg-white p-5 rounded-2xl border border-slate-200 shadow-sm space-y-3">
          <div className="flex items-center justify-between">
            <span className="text-[10px] font-bold bg-blue-100 text-blue-800 px-2.5 py-0.5 rounded-full uppercase">
              Academic Portal
            </span>
            <a
              href="/api/demo-sources?site=university"
              target="_blank"
              rel="noopener noreferrer"
              className="text-xs font-semibold text-blue-600 hover:text-blue-800 flex items-center"
            >
              <Eye className="h-3.5 w-3.5 mr-1" /> View HTML <ExternalLink className="h-3 w-3 ml-1" />
            </a>
          </div>
          <div>
            <h3 className="font-bold text-slate-900 text-sm">State Institute of Technology Notices</h3>
            <p className="text-xs text-slate-500 mt-0.5">
              Simulates official university bulletins for exam schedules, research internships, scholarships, and fellowships.
            </p>
          </div>
          <div className="pt-2 border-t border-slate-100 text-[11px] text-slate-400 font-mono truncate">
            /api/demo-sources?site=university
          </div>
        </div>

        {/* Tech Careers Card */}
        <div className="bg-white p-5 rounded-2xl border border-slate-200 shadow-sm space-y-3">
          <div className="flex items-center justify-between">
            <span className="text-[10px] font-bold bg-purple-100 text-purple-800 px-2.5 py-0.5 rounded-full uppercase">
              Corporate Careers
            </span>
            <a
              href="/api/demo-sources?site=techcareers"
              target="_blank"
              rel="noopener noreferrer"
              className="text-xs font-semibold text-purple-600 hover:text-purple-800 flex items-center"
            >
              <Eye className="h-3.5 w-3.5 mr-1" /> View HTML <ExternalLink className="h-3 w-3 ml-1" />
            </a>
          </div>
          <div>
            <h3 className="font-bold text-slate-900 text-sm">Nexus Labs Careers Board</h3>
            <p className="text-xs text-slate-500 mt-0.5">
              Simulates technology company careers portal for SWE interns, SDE openings, and graduate trainee positions.
            </p>
          </div>
          <div className="pt-2 border-t border-slate-100 text-[11px] text-slate-400 font-mono truncate">
            /api/demo-sources?site=techcareers
          </div>
        </div>
      </div>

      {/* Interactive Notice Publisher Form */}
      <div className="bg-white p-6 rounded-2xl border border-slate-200 shadow-sm space-y-4">
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-2 pb-3 border-b border-slate-100">
          <div>
            <h3 className="text-base font-bold text-slate-900 flex items-center">
              <PlusCircle className="h-4 w-4 mr-2 text-blue-600" />
              Publish a Test Notice to Mock Portal
            </h3>
            <p className="text-xs text-slate-500 mt-0.5">
              Inject a new notice on the fly, then run a scan to watch Notice Watch catch it!
            </p>
          </div>

          <div className="flex items-center space-x-1.5 text-xs font-medium">
            <span className="text-slate-400">Quick Fill:</span>
            <button
              type="button"
              onClick={() => loadPreset('internship')}
              className="px-2 py-1 bg-slate-100 hover:bg-slate-200 text-slate-700 rounded-md"
            >
              Internship
            </button>
            <button
              type="button"
              onClick={() => loadPreset('scholarship')}
              className="px-2 py-1 bg-slate-100 hover:bg-slate-200 text-slate-700 rounded-md"
            >
              Scholarship
            </button>
            <button
              type="button"
              onClick={() => loadPreset('exam')}
              className="px-2 py-1 bg-slate-100 hover:bg-slate-200 text-slate-700 rounded-md"
            >
              Exam
            </button>
          </div>
        </div>

        {publishMessage && (
          <div className="p-3 bg-emerald-50 border border-emerald-200 text-emerald-800 rounded-xl text-xs font-medium flex items-center justify-between">
            <span className="flex items-center">
              <CheckCircle2 className="h-4 w-4 text-emerald-600 mr-1.5 shrink-0" />
              {publishMessage}
            </span>
            <button onClick={() => setPublishMessage(null)} className="underline ml-2">
              Dismiss
            </button>
          </div>
        )}

        <form onSubmit={handlePublish} className="space-y-4">
          <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
            <div>
              <label className="block text-xs font-semibold text-slate-700">Target Mock Portal</label>
              <select
                value={site}
                onChange={(e) => setSite(e.target.value as any)}
                className="mt-1 block w-full px-3 py-2 border border-slate-300 rounded-lg text-sm text-slate-900 focus:outline-none focus:ring-2 focus:ring-blue-500 bg-white"
              >
                <option value="university">University Bulletin (site=university)</option>
                <option value="techcareers">Tech Careers (site=techcareers)</option>
              </select>
            </div>

            <div className="sm:col-span-2">
              <label className="block text-xs font-semibold text-slate-700">Notice Title</label>
              <input
                type="text"
                required
                value={title}
                onChange={(e) => setTitle(e.target.value)}
                placeholder="e.g. Summer Research Internship 2027"
                className="mt-1 block w-full px-3 py-2 border border-slate-300 rounded-lg text-sm text-slate-900 focus:outline-none focus:ring-2 focus:ring-blue-500"
              />
            </div>
          </div>

          <div>
            <label className="block text-xs font-semibold text-slate-700">Notice Text Content</label>
            <textarea
              rows={3}
              required
              value={content}
              onChange={(e) => setContent(e.target.value)}
              placeholder="Include details like role, stipend, eligibility criteria, and deadline..."
              className="mt-1 block w-full px-3 py-2 border border-slate-300 rounded-lg text-sm text-slate-900 focus:outline-none focus:ring-2 focus:ring-blue-500"
            />
          </div>

          <div className="flex flex-wrap items-center justify-between gap-3 pt-2">
            <button
              type="submit"
              disabled={publishing}
              className="inline-flex items-center px-4 py-2 bg-blue-600 hover:bg-blue-700 text-white rounded-xl text-xs font-semibold shadow-sm transition-colors disabled:opacity-50"
            >
              <Send className="h-3.5 w-3.5 mr-1.5" />
              {publishing ? 'Publishing...' : 'Publish to Mock Portal'}
            </button>

            <button
              type="button"
              onClick={handleScanAll}
              disabled={scanning}
              className="inline-flex items-center px-4 py-2 bg-slate-900 hover:bg-slate-800 text-white rounded-xl text-xs font-semibold shadow-sm transition-colors disabled:opacity-50"
            >
              <RefreshCw className={`h-3.5 w-3.5 mr-1.5 ${scanning ? 'animate-spin text-blue-400' : ''}`} />
              {scanning ? 'Running crawler...' : 'Scan Watches Now & Verify Alert'}
            </button>
          </div>
        </form>

        {scanResult && (
          <div className="mt-4 p-4 bg-purple-50 border border-purple-200 text-purple-900 rounded-xl text-xs font-medium flex items-center justify-between">
            <span>{scanResult}</span>
            <Link
              href="/dashboard/alerts"
              className="underline font-bold text-purple-700 hover:text-purple-900 ml-3 shrink-0"
            >
              Go to Alerts &rarr;
            </Link>
          </div>
        )}
      </div>

      {/* Architectural Guarantee Card */}
      <div className="bg-slate-100 p-5 rounded-2xl border border-slate-200 space-y-2 text-xs text-slate-600">
        <h4 className="font-semibold text-slate-800 flex items-center">
          <ShieldCheck className="h-4 w-4 mr-1.5 text-emerald-600" />
          Crawl Boundary Verification
        </h4>
        <p className="leading-relaxed">
          The watches seeded for your demo account point directly to these mock portals. When the worker runs, it checks only these local routes, proving that zero internet scraping occurs while providing 100% testable detection and deduplication.
        </p>
      </div>
    </div>
  );
}
