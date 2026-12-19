'use client';

import { useState, type FormEvent } from 'react';
import Link from 'next/link';
import {
  ArrowUpRight,
  Check,
  Lock,
  LogOut,
  Plus,
  Save,
  Trash2,
  Upload,
} from 'lucide-react';
import type { PortfolioData } from '@/lib/portfolio-types';

type TabId = 'profile' | 'background' | 'projects' | 'skills' | 'milestones';

interface PortfolioAdminStudioProps {
  initialAuthenticated: boolean;
  initialData: PortfolioData | null;
}

export function PortfolioAdminStudio({
  initialAuthenticated,
  initialData,
}: PortfolioAdminStudioProps) {
  const [authenticated, setAuthenticated] = useState(initialAuthenticated);
  const [data, setData] = useState<PortfolioData | null>(initialData);
  const [activeTab, setActiveTab] = useState<TabId>('profile');

  // Login form state
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [loginError, setLoginError] = useState('');
  const [loggingIn, setLoggingIn] = useState(false);
  const [uploadingBadgeIdx, setUploadingBadgeIdx] = useState<number | null>(null);
  const [uploadingResume, setUploadingResume] = useState(false);

  // Save state
  const [saving, setSaving] = useState(false);
  const [saveMessage, setSaveMessage] = useState('');
  const [saveError, setSaveError] = useState('');

  const handleLogin = async (e: FormEvent) => {
    e.preventDefault();
    setLoginError('');
    setLoggingIn(true);
    try {
      const res = await fetch('/api/portfolio-admin/login', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ email, password }),
      });
      if (!res.ok) {
        const err = (await res.json()) as { error?: string };
        setLoginError(err.error ?? 'Invalid credentials.');
        setLoggingIn(false);
        return;
      }

      const dataRes = await fetch('/api/portfolio', { cache: 'no-store' });
      const loaded = (await dataRes.json()) as PortfolioData;
      setData(loaded);
      setAuthenticated(true);
      setPassword('');
    } catch {
      setLoginError('Network error while signing in.');
    } finally {
      setLoggingIn(false);
    }
  };

  const handleLogout = async () => {
    await fetch('/api/portfolio-admin/login', { method: 'DELETE' });
    setAuthenticated(false);
    setData(null);
  };

  const handleSave = async () => {
    if (!data) return;
    setSaving(true);
    setSaveMessage('');
    setSaveError('');
    try {
      const res = await fetch('/api/portfolio', {
        method: 'PUT',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(data),
      });
      if (!res.ok) {
        const err = (await res.json()) as { error?: string };
        setSaveError(err.error ?? 'Failed to save.');
        return;
      }
      setSaveMessage('Saved & Published to live portfolio');
      window.setTimeout(() => setSaveMessage(''), 3000);
    } catch {
      setSaveError('Network error while saving.');
    } finally {
      setSaving(false);
    }
  };

  const handleBadgeUpload = async (idx: number, file: File | null) => {
    if (!file || !data) return;
    setUploadingBadgeIdx(idx);
    setSaveError('');
    try {
      const formData = new FormData();
      formData.append('file', file);
      const res = await fetch('/api/portfolio-admin/upload', {
        method: 'POST',
        body: formData,
      });
      const json = (await res.json()) as { url?: string; error?: string };
      if (!res.ok || !json.url) {
        setSaveError(json.error ?? 'Badge image upload failed.');
        return;
      }
      const next = [...data.certifications];
      next[idx] = { ...next[idx], badgeImage: json.url };
      setData({ ...data, certifications: next });
      setSaveMessage('Badge image uploaded — click Save & Publish');
      window.setTimeout(() => setSaveMessage(''), 3500);
    } catch {
      setSaveError('Network error while uploading badge image.');
    } finally {
      setUploadingBadgeIdx(null);
    }
  };

  const handleResumeUpload = async (file: File | null) => {
    if (!file || !data) return;
    setUploadingResume(true);
    setSaveError('');
    setSaveMessage('');
    try {
      const formData = new FormData();
      formData.append('file', file);
      const res = await fetch('/api/portfolio-admin/resume', {
        method: 'POST',
        body: formData,
      });
      const json = (await res.json()) as {
        url?: string;
        filename?: string;
        error?: string;
      };
      if (!res.ok || !json.url) {
        setSaveError(json.error ?? 'Resume PDF upload failed.');
        return;
      }
      const updated: PortfolioData = {
        ...data,
        profile: {
          ...data.profile,
          resumePdfUrl: json.url,
          resumeFileName: json.filename ?? file.name,
        },
      };
      setData(updated);
      const saveRes = await fetch('/api/portfolio', {
        method: 'PUT',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(updated),
      });
      if (!saveRes.ok) {
        setSaveError('Resume uploaded, but failed to publish profile link.');
        return;
      }
      setSaveMessage('Resume PDF uploaded & published!');
      window.setTimeout(() => setSaveMessage(''), 3500);
    } catch {
      setSaveError('Network error while uploading resume PDF.');
    } finally {
      setUploadingResume(false);
    }
  };

  const handleResumeRemove = async () => {
    if (!data) return;
    setUploadingResume(true);
    setSaveError('');
    try {
      await fetch('/api/portfolio-admin/resume', { method: 'DELETE' });
      const updated: PortfolioData = {
        ...data,
        profile: {
          ...data.profile,
          resumePdfUrl: '',
          resumeFileName: '',
        },
      };
      setData(updated);
      await fetch('/api/portfolio', {
        method: 'PUT',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(updated),
      });
      setSaveMessage('Reverted to built-in Print Resume');
      window.setTimeout(() => setSaveMessage(''), 3000);
    } catch {
      setSaveError('Failed to remove uploaded resume.');
    } finally {
      setUploadingResume(false);
    }
  };

  if (!authenticated || !data) {
    return (
      <main className="flex min-h-screen items-center justify-center bg-[#D7E5EC] px-4 py-12">
        <div className="w-full max-w-md rounded-2xl border-2 border-[#102130] bg-[#EEF5F9] p-7 shadow-[7px_7px_0px_#102130]">
          <div className="mb-6 flex items-center gap-3">
            <span className="inline-flex h-10 w-10 items-center justify-center rounded-xl border-2 border-[#102130] bg-[#FFD43B] text-[#102130]">
              <Lock className="h-5 w-5" />
            </span>
            <div>
              <p className="font-mono text-[10px] font-bold uppercase tracking-[0.2em] text-[#3D6D93]">
                Private Access Only
              </p>
              <h1 className="text-xl font-extrabold text-[#102130]">
                Portfolio Admin Studio
              </h1>
            </div>
          </div>

          <form onSubmit={handleLogin} className="space-y-4">
            <div>
              <label
                htmlFor="admin-email"
                className="block font-mono text-xs font-bold text-[#102130]"
              >
                Admin Email
              </label>
              <input
                id="admin-email"
                type="email"
                required
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                placeholder="you@example.com"
                className="mt-1 w-full rounded-xl border-2 border-[#102130]/25 bg-white px-3.5 py-2.5 text-sm text-[#102130] focus:border-[#102130] focus:outline-none"
              />
            </div>

            <div>
              <label
                htmlFor="admin-password"
                className="block font-mono text-xs font-bold text-[#102130]"
              >
                Admin Password
              </label>
              <input
                id="admin-password"
                type="password"
                required
                value={password}
                onChange={(e) => setPassword(e.target.value)}
                placeholder="Enter secret password"
                className="mt-1 w-full rounded-xl border-2 border-[#102130]/25 bg-white px-3.5 py-2.5 text-sm text-[#102130] focus:border-[#102130] focus:outline-none"
              />
            </div>

            {loginError && (
              <p className="rounded-lg border border-red-300 bg-red-50 px-3 py-2 font-mono text-xs text-red-700">
                {loginError}
              </p>
            )}

            <button
              type="submit"
              disabled={loggingIn}
              className="w-full rounded-full border-2 border-[#102130] bg-[#6699C0] py-2.5 font-mono text-xs font-extrabold uppercase tracking-wider text-white shadow-[3px_3px_0px_#102130] transition-transform hover:-translate-y-0.5 disabled:opacity-60"
            >
              {loggingIn ? 'Unlocking...' : 'Sign In to Editor →'}
            </button>
          </form>
        </div>
      </main>
    );
  }

  const tabs: { id: TabId; label: string }[] = [
    { id: 'profile', label: 'Profile & Banner' },
    { id: 'background', label: 'Experience & Education' },
    { id: 'projects', label: 'Projects' },
    { id: 'skills', label: 'Technical Skills' },
    { id: 'milestones', label: 'Awards & Badges' },
  ];

  return (
    <div className="min-h-screen bg-[#D7E5EC] pb-20 text-[#102130]">
      {/* Sticky Admin Toolbar */}
      <header className="sticky top-0 z-40 border-b-2 border-[#102130] bg-[#EEF5F9]/95 backdrop-blur-md">
        <div className="mx-auto flex max-w-6xl flex-wrap items-center justify-between gap-3 px-4 py-3 sm:px-6 lg:px-8">
          <div className="flex items-center gap-3">
            <span className="rounded-lg border-2 border-[#102130] bg-[#FFD43B] px-2.5 py-1 font-mono text-xs font-extrabold text-[#102130]">
              ADMIN STUDIO
            </span>
            <span className="hidden sm:inline font-mono text-xs text-[#39556C]">
              Edits save directly to{' '}
              <code className="font-bold text-[#102130]">
                data/portfolio-content.json
              </code>
            </span>
          </div>

          <div className="flex flex-wrap items-center gap-2.5">
            {saveMessage && (
              <span className="inline-flex items-center gap-1 rounded-full border border-emerald-700/30 bg-emerald-100 px-3 py-1 font-mono text-xs font-bold text-emerald-900">
                <Check className="h-3.5 w-3.5" />
                <span>{saveMessage}</span>
              </span>
            )}
            {saveError && (
              <span className="rounded-full bg-red-100 px-3 py-1 font-mono text-xs font-bold text-red-800">
                {saveError}
              </span>
            )}

            <button
              type="button"
              onClick={handleSave}
              disabled={saving}
              className="inline-flex items-center gap-1.5 rounded-full border-2 border-[#102130] bg-[#6699C0] px-4 py-1.5 font-mono text-xs font-bold text-white shadow-[3px_3px_0px_#102130] transition-transform hover:-translate-y-0.5 disabled:opacity-60"
            >
              <Save className="h-3.5 w-3.5" />
              <span>{saving ? 'Saving...' : 'Save & Publish'}</span>
            </button>

            <Link
              href="/"
              target="_blank"
              className="inline-flex items-center gap-1 rounded-full border-2 border-[#102130] bg-white px-3.5 py-1.5 font-mono text-xs font-bold text-[#102130] shadow-[2px_2px_0px_#102130]"
            >
              <span>Live Link</span>
              <ArrowUpRight className="h-3.5 w-3.5" />
            </Link>

            <button
              type="button"
              onClick={handleLogout}
              className="inline-flex items-center gap-1 rounded-full border-2 border-[#102130] bg-[#FFD43B] px-3 py-1.5 font-mono text-xs font-bold text-[#102130]"
            >
              <LogOut className="h-3.5 w-3.5" />
              <span>Sign Out</span>
            </button>
          </div>
        </div>
      </header>

      <main className="mx-auto max-w-6xl px-4 pt-8 sm:px-6 lg:px-8 space-y-6">
        {/* Section Tabs */}
        <div className="flex flex-wrap gap-2">
          {tabs.map((t) => (
            <button
              key={t.id}
              type="button"
              onClick={() => setActiveTab(t.id)}
              className={`rounded-full border-2 px-4 py-1.5 font-mono text-xs font-bold transition-all ${
                activeTab === t.id
                  ? 'border-[#102130] bg-[#102130] text-[#FFD43B]'
                  : 'border-[#102130]/25 bg-white text-[#102130] hover:border-[#102130]'
              }`}
            >
              {t.label}
            </button>
          ))}
        </div>

        {/* TAB 1: PROFILE & BANNER */}
        {activeTab === 'profile' && (
          <div className="grid grid-cols-1 gap-6 lg:grid-cols-2">
            <section className="rounded-2xl border-2 border-[#102130] bg-[#EEF5F9] p-6 shadow-[6px_6px_0px_#102130] space-y-4">
              <h2 className="text-lg font-bold">Identity &amp; Hero Details</h2>
              {(
                [
                  ['name', 'Full Name'],
                  ['location', 'Location'],
                  ['email', 'Email'],
                  ['phone', 'Phone'],
                  ['github', 'GitHub URL'],
                  ['linkedin', 'LinkedIn URL'],
                  ['heroCollege', 'Hero College'],
                  ['heroYears', 'Hero Years'],
                  ['heroFocus', 'Hero Focus'],
                  ['heroHighlightTitle', 'Hero Highlight Title'],
                  ['heroHighlightSubtitle', 'Hero Highlight Subtitle'],
                ] as const
              ).map(([key, label]) => (
                <div key={key}>
                  <label className="block font-mono text-[11px] font-bold uppercase text-[#39556C]">
                    {label}
                  </label>
                  <input
                    type="text"
                    value={data.profile[key]}
                    onChange={(e) =>
                      setData({
                        ...data,
                        profile: { ...data.profile, [key]: e.target.value },
                      })
                    }
                    className="mt-1 w-full rounded-lg border border-[#102130]/25 bg-white px-3 py-2 text-sm"
                  />
                </div>
              ))}
              <div className="sm:col-span-2 rounded-xl border-2 border-[#102130]/20 bg-white p-4">
                <div className="flex flex-wrap items-center justify-between gap-3">
                  <div>
                    <p className="font-mono text-[11px] font-bold uppercase tracking-wider text-[#39556C]">
                      Navbar &ldquo;Resume PDF&rdquo; File
                    </p>
                    <p className="mt-0.5 text-xs text-[#39556C]">
                      {data.profile.resumePdfUrl
                        ? `Active PDF: ${data.profile.resumeFileName || 'Uploaded Resume.pdf'}`
                        : 'No custom PDF uploaded yet (currently uses browser Print-to-PDF).'}
                    </p>
                  </div>
                  <div className="flex flex-wrap items-center gap-2">
                    {data.profile.resumePdfUrl && (
                      <>
                        <a
                          href={data.profile.resumePdfUrl}
                          target="_blank"
                          rel="noopener noreferrer"
                          className="inline-flex items-center gap-1 rounded-lg border border-[#102130]/30 bg-[#EEF5F9] px-3 py-1.5 font-mono text-xs font-bold text-[#102130] hover:bg-white"
                        >
                          <span>Preview PDF</span>
                          <ArrowUpRight className="h-3.5 w-3.5" />
                        </a>
                        <button
                          type="button"
                          onClick={handleResumeRemove}
                          disabled={uploadingResume}
                          className="inline-flex items-center gap-1 rounded-lg border border-red-300 bg-red-50 px-3 py-1.5 font-mono text-xs font-bold text-red-700 hover:bg-red-100"
                        >
                          <Trash2 className="h-3.5 w-3.5" />
                          <span>Remove</span>
                        </button>
                      </>
                    )}
                    <label className="inline-flex cursor-pointer items-center gap-1.5 rounded-lg border-2 border-[#102130] bg-[#FFD43B] px-3.5 py-1.5 font-mono text-xs font-bold text-[#102130] shadow-[2px_2px_0px_#102130] transition-transform hover:-translate-y-0.5">
                      <Upload className="h-3.5 w-3.5" />
                      <span>
                        {uploadingResume
                          ? 'Uploading PDF...'
                          : data.profile.resumePdfUrl
                            ? 'Replace Resume PDF'
                            : 'Upload Resume PDF'}
                      </span>
                      <input
                        type="file"
                        accept="application/pdf,.pdf"
                        className="sr-only"
                        disabled={uploadingResume}
                        onChange={(e) => {
                          const file = e.target.files?.[0] ?? null;
                          void handleResumeUpload(file);
                          e.currentTarget.value = '';
                        }}
                      />
                    </label>
                  </div>
                </div>
              </div>
            </section>

            <section className="rounded-2xl border-2 border-[#102130] bg-[#EEF5F9] p-6 shadow-[6px_6px_0px_#102130] space-y-4">
              <h2 className="text-lg font-bold">
                Ribbon Banner Highlights (4 Slots)
              </h2>
              {data.bannerHighlights.map((item, idx) => (
                <div
                  key={idx}
                  className="grid grid-cols-2 gap-3 rounded-xl border border-[#102130]/20 bg-white p-3.5"
                >
                  <div>
                    <label className="block font-mono text-[10px] font-bold uppercase text-[#39556C]">
                      Label
                    </label>
                    <input
                      type="text"
                      value={item.label}
                      onChange={(e) => {
                        const next = [...data.bannerHighlights];
                        next[idx] = { ...item, label: e.target.value };
                        setData({ ...data, bannerHighlights: next });
                      }}
                      className="mt-1 w-full rounded-lg border border-[#102130]/20 px-2.5 py-1.5 text-sm"
                    />
                  </div>
                  <div>
                    <label className="block font-mono text-[10px] font-bold uppercase text-[#39556C]">
                      Value
                    </label>
                    <input
                      type="text"
                      value={item.value}
                      onChange={(e) => {
                        const next = [...data.bannerHighlights];
                        next[idx] = { ...item, value: e.target.value };
                        setData({ ...data, bannerHighlights: next });
                      }}
                      className="mt-1 w-full rounded-lg border border-[#102130]/20 px-2.5 py-1.5 text-sm"
                    />
                  </div>
                </div>
              ))}
            </section>
          </div>
        )}

        {/* TAB 2: EXPERIENCE & EDUCATION */}
        {activeTab === 'background' && (
          <div className="space-y-6">
            <section className="rounded-2xl border-2 border-[#102130] bg-[#EEF5F9] p-6 shadow-[6px_6px_0px_#102130] space-y-4">
              <div className="flex items-center justify-between">
                <h2 className="text-lg font-bold">Experience</h2>
                <button
                  type="button"
                  onClick={() =>
                    setData({
                      ...data,
                      experience: [
                        ...data.experience,
                        {
                          role: 'New Role',
                          organization: 'Organization',
                          period: '2027',
                          mode: 'Remote',
                          highlights: ['Key responsibility or outcome.'],
                        },
                      ],
                    })
                  }
                  className="inline-flex items-center gap-1 rounded-full border-2 border-[#102130] bg-[#FFD43B] px-3 py-1 font-mono text-xs font-bold"
                >
                  <Plus className="h-3.5 w-3.5" />
                  <span>Add Experience</span>
                </button>
              </div>

              {data.experience.map((exp, idx) => (
                <div
                  key={idx}
                  className="space-y-3 rounded-xl border-2 border-[#102130]/20 bg-white p-4"
                >
                  <div className="grid grid-cols-1 gap-3 sm:grid-cols-2">
                    <input
                      type="text"
                      value={exp.role}
                      placeholder="Role"
                      onChange={(e) => {
                        const next = [...data.experience];
                        next[idx] = { ...exp, role: e.target.value };
                        setData({ ...data, experience: next });
                      }}
                      className="rounded-lg border border-[#102130]/25 px-3 py-1.5 text-sm font-semibold"
                    />
                    <input
                      type="text"
                      value={exp.organization}
                      placeholder="Organization"
                      onChange={(e) => {
                        const next = [...data.experience];
                        next[idx] = { ...exp, organization: e.target.value };
                        setData({ ...data, experience: next });
                      }}
                      className="rounded-lg border border-[#102130]/25 px-3 py-1.5 text-sm"
                    />
                    <input
                      type="text"
                      value={exp.period}
                      placeholder="Period"
                      onChange={(e) => {
                        const next = [...data.experience];
                        next[idx] = { ...exp, period: e.target.value };
                        setData({ ...data, experience: next });
                      }}
                      className="rounded-lg border border-[#102130]/25 px-3 py-1.5 text-sm"
                    />
                    <input
                      type="text"
                      value={exp.mode}
                      placeholder="Mode"
                      onChange={(e) => {
                        const next = [...data.experience];
                        next[idx] = { ...exp, mode: e.target.value };
                        setData({ ...data, experience: next });
                      }}
                      className="rounded-lg border border-[#102130]/25 px-3 py-1.5 text-sm"
                    />
                  </div>
                  <textarea
                    rows={2}
                    value={exp.highlights.join('\n')}
                    onChange={(e) => {
                      const next = [...data.experience];
                      next[idx] = {
                        ...exp,
                        highlights: e.target.value
                          .split('\n')
                          .filter((l) => l.trim().length > 0),
                      };
                      setData({ ...data, experience: next });
                    }}
                    className="w-full rounded-lg border border-[#102130]/25 px-3 py-2 text-sm"
                  />
                  <button
                    type="button"
                    onClick={() =>
                      setData({
                        ...data,
                        experience: data.experience.filter((_, i) => i !== idx),
                      })
                    }
                    className="inline-flex items-center gap-1 font-mono text-xs font-bold text-red-700 hover:underline"
                  >
                    <Trash2 className="h-3.5 w-3.5" />
                    <span>Remove</span>
                  </button>
                </div>
              ))}
            </section>

            <section className="rounded-2xl border-2 border-[#102130] bg-[#EEF5F9] p-6 shadow-[6px_6px_0px_#102130] space-y-4">
              <div className="flex items-center justify-between">
                <h2 className="text-lg font-bold">Education</h2>
                <button
                  type="button"
                  onClick={() =>
                    setData({
                      ...data,
                      education: [
                        ...data.education,
                        {
                          degree: 'New Degree / Course',
                          institution: 'Institution Name',
                          location: 'City, State',
                          period: '2026',
                          scoreLabel: 'Score',
                          scoreValue: '9.0/10',
                        },
                      ],
                    })
                  }
                  className="inline-flex items-center gap-1 rounded-full border-2 border-[#102130] bg-[#BAE6FD] px-3 py-1 font-mono text-xs font-bold"
                >
                  <Plus className="h-3.5 w-3.5" />
                  <span>Add Education</span>
                </button>
              </div>

              {data.education.map((edu, idx) => (
                <div
                  key={idx}
                  className="space-y-3 rounded-xl border-2 border-[#102130]/20 bg-white p-4"
                >
                  <div className="grid grid-cols-1 gap-3 sm:grid-cols-3">
                    <input
                      type="text"
                      value={edu.degree}
                      onChange={(e) => {
                        const next = [...data.education];
                        next[idx] = { ...edu, degree: e.target.value };
                        setData({ ...data, education: next });
                      }}
                      className="rounded-lg border border-[#102130]/25 px-3 py-1.5 text-sm font-semibold"
                    />
                    <input
                      type="text"
                      value={edu.institution}
                      onChange={(e) => {
                        const next = [...data.education];
                        next[idx] = { ...edu, institution: e.target.value };
                        setData({ ...data, education: next });
                      }}
                      className="rounded-lg border border-[#102130]/25 px-3 py-1.5 text-sm"
                    />
                    <input
                      type="text"
                      value={edu.period}
                      onChange={(e) => {
                        const next = [...data.education];
                        next[idx] = { ...edu, period: e.target.value };
                        setData({ ...data, education: next });
                      }}
                      className="rounded-lg border border-[#102130]/25 px-3 py-1.5 text-sm"
                    />
                    <input
                      type="text"
                      value={edu.location}
                      onChange={(e) => {
                        const next = [...data.education];
                        next[idx] = { ...edu, location: e.target.value };
                        setData({ ...data, education: next });
                      }}
                      className="rounded-lg border border-[#102130]/25 px-3 py-1.5 text-sm"
                    />
                    <input
                      type="text"
                      value={edu.scoreLabel}
                      onChange={(e) => {
                        const next = [...data.education];
                        next[idx] = { ...edu, scoreLabel: e.target.value };
                        setData({ ...data, education: next });
                      }}
                      className="rounded-lg border border-[#102130]/25 px-3 py-1.5 text-sm"
                    />
                    <input
                      type="text"
                      value={edu.scoreValue}
                      onChange={(e) => {
                        const next = [...data.education];
                        next[idx] = { ...edu, scoreValue: e.target.value };
                        setData({ ...data, education: next });
                      }}
                      className="rounded-lg border border-[#102130]/25 px-3 py-1.5 text-sm"
                    />
                  </div>
                  <button
                    type="button"
                    onClick={() =>
                      setData({
                        ...data,
                        education: data.education.filter((_, i) => i !== idx),
                      })
                    }
                    className="inline-flex items-center gap-1 font-mono text-xs font-bold text-red-700 hover:underline"
                  >
                    <Trash2 className="h-3.5 w-3.5" />
                    <span>Remove</span>
                  </button>
                </div>
              ))}
            </section>
          </div>
        )}

        {/* TAB 3: PROJECTS */}
        {activeTab === 'projects' && (
          <section className="rounded-2xl border-2 border-[#102130] bg-[#EEF5F9] p-6 shadow-[6px_6px_0px_#102130] space-y-5">
            <div className="flex items-center justify-between">
              <h2 className="text-lg font-bold">Projects &amp; Prototypes</h2>
              <button
                type="button"
                onClick={() =>
                  setData({
                    ...data,
                    projects: [
                      ...data.projects,
                      {
                        slug: `project-${data.projects.length + 1}`,
                        title: 'New Engineering Build',
                        summary: 'Concise factual summary of the build.',
                        description: ['Implementation highlight 1.'],
                        stack: ['TypeScript', 'Python'],
                        year: '2026',
                        category: 'Software',
                        coverImage: '/projects/ai-anti-cheating.svg',
                        liveUrl: '',
                        repoUrl: data.profile.github,
                        badge: 'New Build',
                        slides: [
                          {
                            label: '01 / Overview',
                            caption: 'Architecture & implementation details.',
                            visualType: 'telemetry',
                          },
                        ],
                      },
                    ],
                  })
                }
                className="inline-flex items-center gap-1 rounded-full border-2 border-[#102130] bg-[#FFD43B] px-3 py-1 font-mono text-xs font-bold"
              >
                <Plus className="h-3.5 w-3.5" />
                <span>Add Project</span>
              </button>
            </div>

            {data.projects.map((proj, idx) => (
              <div
                key={idx}
                className="space-y-3 rounded-xl border-2 border-[#102130]/20 bg-white p-4"
              >
                <div className="grid grid-cols-1 gap-3 sm:grid-cols-3">
                  <input
                    type="text"
                    value={proj.title}
                    placeholder="Title"
                    onChange={(e) => {
                      const next = [...data.projects];
                      next[idx] = { ...proj, title: e.target.value };
                      setData({ ...data, projects: next });
                    }}
                    className="sm:col-span-2 rounded-lg border border-[#102130]/25 px-3 py-1.5 text-sm font-bold"
                  />
                  <input
                    type="text"
                    value={proj.slug}
                    placeholder="URL slug"
                    onChange={(e) => {
                      const next = [...data.projects];
                      next[idx] = { ...proj, slug: e.target.value };
                      setData({ ...data, projects: next });
                    }}
                    className="rounded-lg border border-[#102130]/25 px-3 py-1.5 font-mono text-xs"
                  />
                  <input
                    type="text"
                    value={proj.category}
                    placeholder="Category"
                    onChange={(e) => {
                      const next = [...data.projects];
                      next[idx] = { ...proj, category: e.target.value };
                      setData({ ...data, projects: next });
                    }}
                    className="rounded-lg border border-[#102130]/25 px-3 py-1.5 text-sm"
                  />
                  <input
                    type="text"
                    value={proj.year}
                    placeholder="Year"
                    onChange={(e) => {
                      const next = [...data.projects];
                      next[idx] = { ...proj, year: e.target.value };
                      setData({ ...data, projects: next });
                    }}
                    className="rounded-lg border border-[#102130]/25 px-3 py-1.5 text-sm"
                  />
                  <input
                    type="text"
                    value={proj.badge ?? ''}
                    placeholder="Badge"
                    onChange={(e) => {
                      const next = [...data.projects];
                      next[idx] = { ...proj, badge: e.target.value };
                      setData({ ...data, projects: next });
                    }}
                    className="rounded-lg border border-[#102130]/25 px-3 py-1.5 text-sm"
                  />
                </div>
                <textarea
                  rows={2}
                  value={proj.summary}
                  placeholder="Summary"
                  onChange={(e) => {
                    const next = [...data.projects];
                    next[idx] = { ...proj, summary: e.target.value };
                    setData({ ...data, projects: next });
                  }}
                  className="w-full rounded-lg border border-[#102130]/25 px-3 py-2 text-sm"
                />
                <input
                  type="text"
                  value={proj.stack.join(', ')}
                  placeholder="Stack (comma-separated)"
                  onChange={(e) => {
                    const next = [...data.projects];
                    next[idx] = {
                      ...proj,
                      stack: e.target.value
                        .split(',')
                        .map((s) => s.trim())
                        .filter(Boolean),
                    };
                    setData({ ...data, projects: next });
                  }}
                  className="w-full rounded-lg border border-[#102130]/25 px-3 py-1.5 font-mono text-xs"
                />
                <textarea
                  rows={3}
                  value={proj.description.join('\n')}
                  placeholder="Implementation bullets (one per line)"
                  onChange={(e) => {
                    const next = [...data.projects];
                    next[idx] = {
                      ...proj,
                      description: e.target.value
                        .split('\n')
                        .filter((l) => l.trim().length > 0),
                    };
                    setData({ ...data, projects: next });
                  }}
                  className="w-full rounded-lg border border-[#102130]/25 px-3 py-2 text-sm"
                />
                <button
                  type="button"
                  onClick={() =>
                    setData({
                      ...data,
                      projects: data.projects.filter((_, i) => i !== idx),
                    })
                  }
                  className="inline-flex items-center gap-1 font-mono text-xs font-bold text-red-700 hover:underline"
                >
                  <Trash2 className="h-3.5 w-3.5" />
                  <span>Remove Project</span>
                </button>
              </div>
            ))}
          </section>
        )}

        {/* TAB 4: SKILLS */}
        {activeTab === 'skills' && (
          <section className="rounded-2xl border-2 border-[#102130] bg-[#EEF5F9] p-6 shadow-[6px_6px_0px_#102130] space-y-4">
            <div className="flex items-center justify-between">
              <h2 className="text-lg font-bold">Technical Skill Domains</h2>
              <button
                type="button"
                onClick={() =>
                  setData({
                    ...data,
                    skillGroups: [
                      ...data.skillGroups,
                      { category: 'New Domain', items: ['Skill A', 'Skill B'] },
                    ],
                  })
                }
                className="inline-flex items-center gap-1 rounded-full border-2 border-[#102130] bg-[#DDD6FE] px-3 py-1 font-mono text-xs font-bold"
              >
                <Plus className="h-3.5 w-3.5" />
                <span>Add Domain</span>
              </button>
            </div>

            {data.skillGroups.map((group, idx) => (
              <div
                key={idx}
                className="grid grid-cols-1 gap-3 rounded-xl border-2 border-[#102130]/20 bg-white p-4 sm:grid-cols-12"
              >
                <input
                  type="text"
                  value={group.category}
                  onChange={(e) => {
                    const next = [...data.skillGroups];
                    next[idx] = { ...group, category: e.target.value };
                    setData({ ...data, skillGroups: next });
                  }}
                  className="sm:col-span-4 rounded-lg border border-[#102130]/25 px-3 py-1.5 font-mono text-xs font-bold"
                />
                <input
                  type="text"
                  value={group.items.join(', ')}
                  onChange={(e) => {
                    const next = [...data.skillGroups];
                    next[idx] = {
                      ...group,
                      items: e.target.value
                        .split(',')
                        .map((s) => s.trim())
                        .filter(Boolean),
                    };
                    setData({ ...data, skillGroups: next });
                  }}
                  className="sm:col-span-7 rounded-lg border border-[#102130]/25 px-3 py-1.5 text-sm"
                />
                <button
                  type="button"
                  onClick={() =>
                    setData({
                      ...data,
                      skillGroups: data.skillGroups.filter((_, i) => i !== idx),
                    })
                  }
                  aria-label="Remove skill domain"
                  className="sm:col-span-1 inline-flex items-center justify-center text-red-700"
                >
                  <Trash2 className="h-4 w-4" />
                </button>
              </div>
            ))}
          </section>
        )}

        {/* TAB 5: ACHIEVEMENTS & CERTIFICATIONS */}
        {activeTab === 'milestones' && (
          <div className="space-y-6">
            <section className="rounded-2xl border-2 border-[#102130] bg-[#EEF5F9] p-6 shadow-[6px_6px_0px_#102130] space-y-4">
              <div className="flex items-center justify-between">
                <h2 className="text-lg font-bold">Achievements</h2>
                <button
                  type="button"
                  onClick={() =>
                    setData({
                      ...data,
                      achievements: [
                        ...data.achievements,
                        {
                          title: 'New Achievement',
                          detail: 'Details about the recognition.',
                          tag: 'Award',
                        },
                      ],
                    })
                  }
                  className="inline-flex items-center gap-1 rounded-full border-2 border-[#102130] bg-[#DDD6FE] px-3 py-1 font-mono text-xs font-bold"
                >
                  <Plus className="h-3.5 w-3.5" />
                  <span>Add Achievement</span>
                </button>
              </div>

              {data.achievements.map((item, idx) => (
                <div
                  key={idx}
                  className="grid grid-cols-1 gap-3 rounded-xl border-2 border-[#102130]/20 bg-white p-4 sm:grid-cols-12"
                >
                  <input
                    type="text"
                    value={item.title}
                    onChange={(e) => {
                      const next = [...data.achievements];
                      next[idx] = { ...item, title: e.target.value };
                      setData({ ...data, achievements: next });
                    }}
                    className="sm:col-span-4 rounded-lg border border-[#102130]/25 px-3 py-1.5 text-sm font-bold"
                  />
                  <input
                    type="text"
                    value={item.tag}
                    onChange={(e) => {
                      const next = [...data.achievements];
                      next[idx] = { ...item, tag: e.target.value };
                      setData({ ...data, achievements: next });
                    }}
                    className="sm:col-span-2 rounded-lg border border-[#102130]/25 px-3 py-1.5 font-mono text-xs"
                  />
                  <input
                    type="text"
                    value={item.detail}
                    onChange={(e) => {
                      const next = [...data.achievements];
                      next[idx] = { ...item, detail: e.target.value };
                      setData({ ...data, achievements: next });
                    }}
                    className="sm:col-span-5 rounded-lg border border-[#102130]/25 px-3 py-1.5 text-sm"
                  />
                  <button
                    type="button"
                    onClick={() =>
                      setData({
                        ...data,
                        achievements: data.achievements.filter(
                          (_, i) => i !== idx
                        ),
                      })
                    }
                    aria-label="Remove achievement"
                    className="sm:col-span-1 inline-flex items-center justify-center text-red-700"
                  >
                    <Trash2 className="h-4 w-4" />
                  </button>
                </div>
              ))}
            </section>

            <section className="rounded-2xl border-2 border-[#102130] bg-[#EEF5F9] p-6 shadow-[6px_6px_0px_#102130] space-y-4">
              <div className="flex items-center justify-between">
                <h2 className="text-lg font-bold">
                  Certifications &amp; Badges (Book Folios)
                </h2>
                <button
                  type="button"
                  onClick={() =>
                    setData({
                      ...data,
                      certifications: [
                        ...data.certifications,
                        {
                          title: 'New Certification',
                          issuer: 'Issuer Name',
                          date: '2026',
                          badgeImage: '/badges/ibm-data-fundamentals.png',
                          verifyUrl: '',
                        },
                      ],
                    })
                  }
                  className="inline-flex items-center gap-1 rounded-full border-2 border-[#102130] bg-[#A7F3D0] px-3 py-1 font-mono text-xs font-bold"
                >
                  <Plus className="h-3.5 w-3.5" />
                  <span>Add Certification</span>
                </button>
              </div>

              {data.certifications.map((cert, idx) => (
                <div
                  key={idx}
                  className="space-y-2.5 rounded-xl border-2 border-[#102130]/20 bg-white p-4"
                >
                  <div className="grid grid-cols-1 gap-3 sm:grid-cols-3">
                    <input
                      type="text"
                      value={cert.title}
                      placeholder="Title"
                      onChange={(e) => {
                        const next = [...data.certifications];
                        next[idx] = { ...cert, title: e.target.value };
                        setData({ ...data, certifications: next });
                      }}
                      className="rounded-lg border border-[#102130]/25 px-3 py-1.5 text-sm font-bold"
                    />
                    <input
                      type="text"
                      value={cert.issuer}
                      placeholder="Issuer"
                      onChange={(e) => {
                        const next = [...data.certifications];
                        next[idx] = { ...cert, issuer: e.target.value };
                        setData({ ...data, certifications: next });
                      }}
                      className="rounded-lg border border-[#102130]/25 px-3 py-1.5 text-sm"
                    />
                    <input
                      type="text"
                      value={cert.date}
                      placeholder="Date"
                      onChange={(e) => {
                        const next = [...data.certifications];
                        next[idx] = { ...cert, date: e.target.value };
                        setData({ ...data, certifications: next });
                      }}
                      className="rounded-lg border border-[#102130]/25 px-3 py-1.5 text-sm"
                    />
                    <div className="sm:col-span-3 flex flex-wrap items-center gap-3 rounded-xl border border-[#102130]/15 bg-[#EEF5F9]/70 p-2.5">
                      <div className="flex h-12 w-12 shrink-0 items-center justify-center overflow-hidden rounded-lg border border-[#102130]/20 bg-white p-1">
                        {cert.badgeImage ? (
                          // eslint-disable-next-line @next/next/no-img-element
                          <img
                            src={cert.badgeImage}
                            alt={cert.title || 'Badge preview'}
                            className="h-full w-full object-contain"
                          />
                        ) : (
                          <span className="font-mono text-[9px] text-[#58758D]">
                            No img
                          </span>
                        )}
                      </div>
                      <input
                        type="text"
                        value={cert.badgeImage}
                        placeholder="Badge image path or upload ->"
                        onChange={(e) => {
                          const next = [...data.certifications];
                          next[idx] = { ...cert, badgeImage: e.target.value };
                          setData({ ...data, certifications: next });
                        }}
                        className="min-w-[180px] flex-1 rounded-lg border border-[#102130]/25 bg-white px-3 py-1.5 font-mono text-xs"
                      />
                      <label className="inline-flex cursor-pointer items-center gap-1.5 rounded-lg border-2 border-[#102130] bg-[#FFD43B] px-3 py-1.5 font-mono text-xs font-bold text-[#102130] shadow-[2px_2px_0px_#102130] transition-transform hover:-translate-y-0.5">
                        <Upload className="h-3.5 w-3.5" />
                        <span>
                          {uploadingBadgeIdx === idx
                            ? 'Uploading...'
                            : 'Upload Badge'}
                        </span>
                        <input
                          type="file"
                          accept="image/png,image/jpeg,image/webp,image/svg+xml"
                          className="sr-only"
                          disabled={uploadingBadgeIdx === idx}
                          onChange={(e) => {
                            const file = e.target.files?.[0] ?? null;
                            void handleBadgeUpload(idx, file);
                            e.currentTarget.value = '';
                          }}
                        />
                      </label>
                    </div>
                    <input
                      type="text"
                      value={cert.verifyUrl ?? ''}
                      placeholder="Verification URL"
                      onChange={(e) => {
                        const next = [...data.certifications];
                        next[idx] = { ...cert, verifyUrl: e.target.value };
                        setData({ ...data, certifications: next });
                      }}
                      className="sm:col-span-3 rounded-lg border border-[#102130]/25 px-3 py-1.5 font-mono text-xs"
                    />
                  </div>
                  <button
                    type="button"
                    onClick={() =>
                      setData({
                        ...data,
                        certifications: data.certifications.filter(
                          (_, i) => i !== idx
                        ),
                      })
                    }
                    className="inline-flex items-center gap-1 font-mono text-xs font-bold text-red-700 hover:underline"
                  >
                    <Trash2 className="h-3.5 w-3.5" />
                    <span>Remove</span>
                  </button>
                </div>
              ))}
            </section>
          </div>
        )}
      </main>
    </div>
  );
}
