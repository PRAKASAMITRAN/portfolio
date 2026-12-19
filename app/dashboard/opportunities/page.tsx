'use client';

import React, { useEffect, useState } from 'react';
import {
  BookmarkCheck,
  Plus,
  Calendar,
  ExternalLink,
  Trash2,
  Edit3,
  CheckCircle2,
  X,
  Clock,
  Briefcase,
} from 'lucide-react';

interface Opportunity {
  id: string;
  title: string;
  organization?: string | null;
  sourceUrl: string;
  stage: 'SAVED' | 'APPLIED' | 'INTERVIEW' | 'OFFER' | 'REJECTED';
  notes?: string | null;
  deadlineDate?: string | null;
  createdAt: string;
}

const STAGES = [
  { key: 'ALL', label: 'All Opportunities' },
  { key: 'SAVED', label: 'Saved' },
  { key: 'APPLIED', label: 'Applied' },
  { key: 'INTERVIEW', label: 'Interviewing' },
  { key: 'OFFER', label: 'Offer Received' },
  { key: 'REJECTED', label: 'Closed' },
];

export default function OpportunitiesPage() {
  const [opportunities, setOpportunities] = useState<Opportunity[]>([]);
  const [loading, setLoading] = useState(true);
  const [stageFilter, setStageFilter] = useState('ALL');
  const [modalOpen, setModalOpen] = useState(false);
  const [editingOpp, setEditingOpp] = useState<Opportunity | null>(null);

  // Form State
  const [title, setTitle] = useState('');
  const [organization, setOrganization] = useState('');
  const [sourceUrl, setSourceUrl] = useState('');
  const [stage, setStage] = useState<'SAVED' | 'APPLIED' | 'INTERVIEW' | 'OFFER' | 'REJECTED'>('SAVED');
  const [notes, setNotes] = useState('');
  const [deadlineDate, setDeadlineDate] = useState('');
  const [submitting, setSubmitting] = useState(false);

  const loadOpportunities = async () => {
    try {
      const res = await fetch(`/api/opportunities?stage=${stageFilter}`, { cache: 'no-store' });
      const data = await res.json();
      setOpportunities(data.opportunities || []);
    } catch (err) {
      console.error('Failed to load opportunities:', err);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    loadOpportunities();
  }, [stageFilter]);

  const openAddModal = () => {
    setEditingOpp(null);
    setTitle('');
    setOrganization('');
    setSourceUrl('');
    setStage('SAVED');
    setNotes('');
    setDeadlineDate('');
    setModalOpen(true);
  };

  const openEditModal = (opp: Opportunity) => {
    setEditingOpp(opp);
    setTitle(opp.title);
    setOrganization(opp.organization || '');
    setSourceUrl(opp.sourceUrl);
    setStage(opp.stage);
    setNotes(opp.notes || '');
    setDeadlineDate(opp.deadlineDate ? opp.deadlineDate.slice(0, 10) : '');
    setModalOpen(true);
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setSubmitting(true);

    const payload = {
      title,
      organization: organization || null,
      sourceUrl,
      stage,
      notes: notes || null,
      deadlineDate: deadlineDate ? new Date(deadlineDate).toISOString() : null,
    };

    try {
      let res: Response;
      if (editingOpp) {
        res = await fetch(`/api/opportunities/${editingOpp.id}`, {
          method: 'PATCH',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify(payload),
        });
      } else {
        res = await fetch('/api/opportunities', {
          method: 'POST',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify(payload),
        });
      }

      if (res.ok) {
        setModalOpen(false);
        await loadOpportunities();
      }
    } catch (err) {
      console.error('Failed to save opportunity:', err);
    } finally {
      setSubmitting(false);
    }
  };

  const handleDelete = async (id: string) => {
    if (!confirm('Are you sure you want to remove this opportunity?')) return;
    try {
      const res = await fetch(`/api/opportunities/${id}`, { method: 'DELETE' });
      if (res.ok) await loadOpportunities();
    } catch (err) {
      console.error('Failed to delete opportunity:', err);
    }
  };

  const handleQuickStageChange = async (id: string, newStage: Opportunity['stage']) => {
    try {
      await fetch(`/api/opportunities/${id}`, {
        method: 'PATCH',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ stage: newStage }),
      });
      await loadOpportunities();
    } catch (err) {
      console.error('Failed to update stage:', err);
    }
  };

  if (loading) {
    return (
      <div className="space-y-4 animate-pulse">
        <div className="h-8 bg-slate-200 rounded w-1/4"></div>
        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
          {[1, 2, 3, 4].map((i) => (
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
          <h1 className="text-xl sm:text-2xl font-bold text-slate-900 tracking-tight">Saved & Applied Opportunities</h1>
          <p className="text-xs sm:text-sm text-slate-500 mt-1">
            Track your internship, scholarship, and career application milestones in your private workspace.
          </p>
        </div>
        <button
          onClick={openAddModal}
          className="inline-flex items-center justify-center px-4 py-2.5 bg-blue-600 hover:bg-blue-700 text-white rounded-xl text-sm font-semibold shadow-sm transition-colors"
        >
          <Plus className="h-4 w-4 mr-1.5" />
          Add Opportunity
        </button>
      </div>

      {/* Stage Filter Tabs */}
      <div className="flex flex-wrap items-center gap-1.5 bg-white p-1.5 rounded-2xl border border-slate-200 shadow-sm text-xs font-medium">
        {STAGES.map((s) => (
          <button
            key={s.key}
            onClick={() => setStageFilter(s.key)}
            className={`px-3 py-1.5 rounded-xl transition-colors ${
              stageFilter === s.key
                ? 'bg-blue-600 text-white shadow-sm font-semibold'
                : 'text-slate-600 hover:text-slate-900 hover:bg-slate-100'
            }`}
          >
            {s.label}
          </button>
        ))}
      </div>

      {/* Opportunities Grid */}
      {opportunities.length === 0 ? (
        <div className="bg-white rounded-2xl border border-slate-200 p-12 text-center space-y-3">
          <div className="w-12 h-12 bg-blue-50 text-blue-600 rounded-full flex items-center justify-center mx-auto">
            <BookmarkCheck className="h-6 w-6" />
          </div>
          <h3 className="font-bold text-slate-900 text-base">No opportunities tracked in this stage</h3>
          <p className="text-xs text-slate-500 max-w-sm mx-auto">
            Save opportunities directly from your alerts stream or click &apos;Add Opportunity&apos; to track a notice manually.
          </p>
        </div>
      ) : (
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
          {opportunities.map((opp) => (
            <div
              key={opp.id}
              className="bg-white rounded-2xl border border-slate-200 p-5 shadow-sm hover:border-slate-300 transition-all flex flex-col justify-between"
            >
              <div className="space-y-2">
                <div className="flex items-start justify-between gap-2">
                  <span
                    className={`text-[10px] font-bold px-2 py-0.5 rounded ${
                      opp.stage === 'SAVED'
                        ? 'bg-amber-100 text-amber-800'
                        : opp.stage === 'APPLIED'
                        ? 'bg-blue-100 text-blue-800'
                        : opp.stage === 'INTERVIEW'
                        ? 'bg-purple-100 text-purple-800'
                        : opp.stage === 'OFFER'
                        ? 'bg-emerald-100 text-emerald-800'
                        : 'bg-slate-100 text-slate-600'
                    }`}
                  >
                    {opp.stage}
                  </span>

                  {opp.deadlineDate && (
                    <span className="text-[11px] font-bold text-red-600 bg-red-50 border border-red-200 px-2 py-0.5 rounded-md flex items-center">
                      <Clock className="h-3 w-3 mr-1" />
                      {new Date(opp.deadlineDate).toLocaleDateString()}
                    </span>
                  )}
                </div>

                <h4 className="font-bold text-slate-900 text-sm leading-snug">{opp.title}</h4>

                {opp.organization && (
                  <p className="text-xs text-slate-600 font-medium flex items-center">
                    <Briefcase className="h-3 w-3 mr-1 text-slate-400" />
                    {opp.organization}
                  </p>
                )}

                {opp.notes && (
                  <p className="text-xs text-slate-500 bg-slate-50 p-2.5 rounded-xl border border-slate-100 italic">
                    {opp.notes}
                  </p>
                )}
              </div>

              <div className="mt-4 pt-3 border-t border-slate-100 flex items-center justify-between text-xs">
                <a
                  href={opp.sourceUrl}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="inline-flex items-center text-blue-600 hover:text-blue-800 font-semibold"
                >
                  Source <ExternalLink className="h-3 w-3 ml-1" />
                </a>

                <div className="flex items-center space-x-1.5">
                  <select
                    value={opp.stage}
                    onChange={(e) => handleQuickStageChange(opp.id, e.target.value as any)}
                    className="text-[11px] border border-slate-200 rounded px-1.5 py-1 bg-white text-slate-700"
                  >
                    <option value="SAVED">Saved</option>
                    <option value="APPLIED">Applied</option>
                    <option value="INTERVIEW">Interview</option>
                    <option value="OFFER">Offer</option>
                    <option value="REJECTED">Closed</option>
                  </select>

                  <button
                    onClick={() => openEditModal(opp)}
                    className="p-1 text-slate-400 hover:text-blue-600 rounded"
                    title="Edit"
                  >
                    <Edit3 className="h-3.5 w-3.5" />
                  </button>

                  <button
                    onClick={() => handleDelete(opp.id)}
                    className="p-1 text-slate-400 hover:text-red-600 rounded"
                    title="Delete"
                  >
                    <Trash2 className="h-3.5 w-3.5" />
                  </button>
                </div>
              </div>
            </div>
          ))}
        </div>
      )}

      {/* Add / Edit Opportunity Modal */}
      {modalOpen && (
        <div className="fixed inset-0 bg-slate-900/50 backdrop-blur-sm z-50 flex items-center justify-center p-4">
          <div className="bg-white rounded-2xl max-w-md w-full p-6 shadow-xl border border-slate-200 space-y-4">
            <div className="flex items-center justify-between pb-3 border-b border-slate-100">
              <h3 className="text-base font-bold text-slate-900">
                {editingOpp ? 'Edit Opportunity' : 'Track Opportunity'}
              </h3>
              <button onClick={() => setModalOpen(false)} className="text-slate-400 hover:text-slate-600">
                <X className="h-5 w-5" />
              </button>
            </div>

            <form onSubmit={handleSubmit} className="space-y-3.5">
              <div>
                <label className="block text-xs font-semibold text-slate-700">Opportunity Title</label>
                <input
                  type="text"
                  required
                  value={title}
                  onChange={(e) => setTitle(e.target.value)}
                  placeholder="e.g. Software Engineering Intern"
                  className="mt-1 block w-full px-3 py-2 border border-slate-300 rounded-lg text-sm text-slate-900 focus:outline-none focus:ring-2 focus:ring-blue-500"
                />
              </div>

              <div>
                <label className="block text-xs font-semibold text-slate-700">Organization / Issuer</label>
                <input
                  type="text"
                  value={organization}
                  onChange={(e) => setOrganization(e.target.value)}
                  placeholder="e.g. State University / Nexus Labs"
                  className="mt-1 block w-full px-3 py-2 border border-slate-300 rounded-lg text-sm text-slate-900 focus:outline-none focus:ring-2 focus:ring-blue-500"
                />
              </div>

              <div>
                <label className="block text-xs font-semibold text-slate-700">Source URL</label>
                <input
                  type="url"
                  required
                  value={sourceUrl}
                  onChange={(e) => setSourceUrl(e.target.value)}
                  placeholder="https://example.com/notice"
                  className="mt-1 block w-full px-3 py-2 border border-slate-300 rounded-lg text-sm text-slate-900 focus:outline-none focus:ring-2 focus:ring-blue-500"
                />
              </div>

              <div className="grid grid-cols-2 gap-3">
                <div>
                  <label className="block text-xs font-semibold text-slate-700">Stage</label>
                  <select
                    value={stage}
                    onChange={(e) => setStage(e.target.value as any)}
                    className="mt-1 block w-full px-3 py-2 border border-slate-300 rounded-lg text-sm text-slate-900 focus:outline-none focus:ring-2 focus:ring-blue-500"
                  >
                    <option value="SAVED">Saved</option>
                    <option value="APPLIED">Applied</option>
                    <option value="INTERVIEW">Interview</option>
                    <option value="OFFER">Offer</option>
                    <option value="REJECTED">Closed</option>
                  </select>
                </div>

                <div>
                  <label className="block text-xs font-semibold text-slate-700">Deadline</label>
                  <input
                    type="date"
                    value={deadlineDate}
                    onChange={(e) => setDeadlineDate(e.target.value)}
                    className="mt-1 block w-full px-3 py-2 border border-slate-300 rounded-lg text-sm text-slate-900 focus:outline-none focus:ring-2 focus:ring-blue-500"
                  />
                </div>
              </div>

              <div>
                <label className="block text-xs font-semibold text-slate-700">Notes & Checklist</label>
                <textarea
                  rows={2}
                  value={notes}
                  onChange={(e) => setNotes(e.target.value)}
                  placeholder="e.g. Resume submitted on portal, follow up next Tuesday"
                  className="mt-1 block w-full px-3 py-2 border border-slate-300 rounded-lg text-sm text-slate-900 focus:outline-none focus:ring-2 focus:ring-blue-500"
                />
              </div>

              <div className="pt-3 border-t border-slate-100 flex items-center justify-end space-x-2">
                <button
                  type="button"
                  onClick={() => setModalOpen(false)}
                  className="px-4 py-2 border border-slate-300 text-slate-700 rounded-lg text-xs font-semibold hover:bg-slate-50"
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  disabled={submitting}
                  className="px-4 py-2 bg-blue-600 hover:bg-blue-700 text-white rounded-lg text-xs font-semibold disabled:opacity-50"
                >
                  {submitting ? 'Saving...' : editingOpp ? 'Update' : 'Save Opportunity'}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
}
