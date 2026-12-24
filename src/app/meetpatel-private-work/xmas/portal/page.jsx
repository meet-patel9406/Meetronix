'use client';

import { useCallback, useEffect, useMemo, useState } from 'react';
import Link from 'next/link';
import {
  CheckCircle2,
  Clock,
  ExternalLink,
  Mail,
  Monitor,
  RefreshCw,
  Search,
  Smartphone,
  Sparkles,
  Trash2,
  Users,
  XCircle,
} from 'lucide-react';

function formatTime(value) {
  if (!value) return '—';
  try {
    return new Date(value).toLocaleString(undefined, {
      month: 'short',
      day: 'numeric',
      hour: '2-digit',
      minute: '2-digit',
    });
  } catch {
    return value;
  }
}

function formatDuration(totalSeconds) {
  const sec = Math.max(0, Math.floor(Number(totalSeconds) || 0));
  const mins = Math.floor(sec / 60);
  const rem = sec % 60;
  if (mins === 0) return `${rem}s`;
  return `${mins}m ${rem}s`;
}

function StatusPill({ opened, time }) {
  if (opened) {
    return (
      <span className="inline-flex items-center gap-1.5 rounded-full border border-emerald-400/30 bg-emerald-500/15 px-2.5 py-1 text-xs font-medium text-emerald-200">
        <CheckCircle2 className="h-3.5 w-3.5 text-emerald-300" />
        <span>Opened</span>
        {time ? <span className="text-emerald-200/70">· {formatTime(time)}</span> : null}
      </span>
    );
  }
  return (
    <span className="inline-flex items-center gap-1.5 rounded-full border border-white/10 bg-white/[0.03] px-2.5 py-1 text-xs text-[#9e8b74]">
      <XCircle className="h-3.5 w-3.5 opacity-70" />
      <span>Not opened</span>
    </span>
  );
}

export default function XmasPortalPage() {
  const [visitors, setVisitors] = useState([]);
  const [loading, setLoading] = useState(true);
  const [refreshing, setRefreshing] = useState(false);
  const [error, setError] = useState('');
  const [filter, setFilter] = useState('all');
  const [query, setQuery] = useState('');
  const [lastUpdated, setLastUpdated] = useState(null);
  const [confirmId, setConfirmId] = useState(null);
  const [deletingId, setDeletingId] = useState(null);

  const loadVisitors = useCallback(async (silent = false) => {
    if (!silent) setRefreshing(true);
    try {
      const res = await fetch('/meetpatel-private-work/xmas/track', { cache: 'no-store' });
      const data = await res.json();
      setVisitors(Array.isArray(data.visitors) ? data.visitors : []);
      setError(data.error || (!data.configured ? 'Supabase is not configured in .env' : ''));
      setLastUpdated(new Date());
    } catch (err) {
      setError(err?.message || 'Failed to load visitors');
    } finally {
      setLoading(false);
      setRefreshing(false);
    }
  }, []);

  useEffect(() => {
    loadVisitors(false);
    const id = setInterval(() => loadVisitors(true), 5000);
    return () => clearInterval(id);
  }, [loadVisitors]);

  const handleDelete = async (v) => {
    const key = v.id || v.session_id;
    if (confirmId !== key) {
      setConfirmId(key);
      return;
    }
    setDeletingId(key);
    setError('');
    try {
      const param = v.id
        ? `id=${encodeURIComponent(v.id)}`
        : `sessionId=${encodeURIComponent(v.session_id)}`;
      const res = await fetch(`/meetpatel-private-work/xmas/track?${param}`, {
        method: 'DELETE',
      });
      const data = await res.json();
      if (!res.ok || !data.ok) {
        setError(data.error || 'Failed to delete record');
        return;
      }
      setVisitors((prev) => prev.filter((item) => (item.id || item.session_id) !== key));
      setConfirmId(null);
    } catch (err) {
      setError(err?.message || 'Failed to delete record');
    } finally {
      setDeletingId(null);
    }
  };

  const stats = useMemo(() => {
    const total = visitors.length;
    const named = visitors.filter((v) => Boolean(v.visitor_name?.trim())).length;
    const indoor = visitors.filter((v) => v.indoor_letter_opened).length;
    const outdoor = visitors.filter((v) => v.outdoor_letter_opened).length;
    const both = visitors.filter((v) => v.indoor_letter_opened && v.outdoor_letter_opened).length;
    return { total, named, indoor, outdoor, both };
  }, [visitors]);

  const filtered = useMemo(() => {
    const q = query.trim().toLowerCase();
    return visitors.filter((v) => {
      if (filter === 'named' && !v.visitor_name?.trim()) return false;
      if (filter === 'both' && !(v.indoor_letter_opened && v.outdoor_letter_opened)) return false;
      if (filter === 'incomplete' && v.indoor_letter_opened && v.outdoor_letter_opened) return false;
      if (!q) return true;
      return (
        (v.visitor_name || '').toLowerCase().includes(q) ||
        (v.device_type || '').toLowerCase().includes(q)
      );
    });
  }, [visitors, filter, query]);

  return (
    <div
      className="min-h-screen text-[#f9eed8] px-4 py-8 sm:px-8"
      style={{
        background:
          'radial-gradient(circle at 18% 8%, rgba(168, 92, 34, 0.22), transparent 42%), radial-gradient(circle at 82% 12%, rgba(44, 96, 68, 0.20), transparent 45%), #110c09',
      }}
    >
      <div className="mx-auto max-w-6xl space-y-6">
        <header className="relative overflow-hidden rounded-3xl border border-[#e7c587]/25 bg-[#1b1410]/85 p-6 shadow-[0_24px_60px_rgba(0,0,0,0.45)] backdrop-blur-md">
          <div className="flex flex-col gap-5 sm:flex-row sm:items-center sm:justify-between">
            <div>
              <div className="inline-flex items-center gap-2 rounded-full border border-[#e7c587]/25 bg-[#e7c587]/10 px-3 py-1 text-[11px] font-semibold uppercase tracking-[0.22em] text-[#f1cf8e]">
                <Sparkles className="h-3.5 w-3.5" />
                Christmas Eve Live Tracker
              </div>
              <h1 className="mt-3 font-serif text-2xl font-bold tracking-tight text-[#fff5e2] sm:text-4xl">
                Visitor &amp; Letter Portal
              </h1>
              <p className="mt-1.5 text-sm text-[#c7b396]">
                Auto-refreshes every 5s ·{' '}
                {lastUpdated ? `Last synced ${lastUpdated.toLocaleTimeString()}` : 'Syncing…'}
              </p>
            </div>
            <div className="flex flex-wrap items-center gap-3">
              <button
                type="button"
                onClick={() => loadVisitors(false)}
                disabled={refreshing}
                className="inline-flex items-center gap-2 rounded-full border border-[#e7c587]/30 bg-[#2a1f18] px-4 py-2.5 text-sm font-medium text-[#fae8c7] transition hover:border-[#e7c587]/60 hover:bg-[#36271e] disabled:opacity-60"
              >
                <RefreshCw className={`h-4 w-4 ${refreshing ? 'animate-spin' : ''}`} />
                Refresh
              </button>
              <Link
                href="/meetpatel-private-work/xmas"
                className="inline-flex items-center gap-2 rounded-full bg-gradient-to-r from-[#edd096] to-[#d9ab5d] px-5 py-2.5 text-sm font-semibold text-[#231509] shadow-lg transition hover:brightness-105"
              >
                Open Xmas Room
                <ExternalLink className="h-4 w-4" />
              </Link>
            </div>
          </div>
        </header>

        {error && (
          <div className="rounded-2xl border border-rose-400/35 bg-rose-950/35 px-5 py-4 text-sm text-rose-100">
            {error}
          </div>
        )}

        <section className="grid grid-cols-2 gap-3 sm:grid-cols-5">
          {[
            { label: 'Entered Link', value: stats.total, icon: Users, accent: 'text-[#f3d49b]' },
            { label: 'Added Name', value: stats.named, icon: Sparkles, accent: 'text-amber-300' },
            { label: 'Indoor Letter', value: stats.indoor, icon: Mail, accent: 'text-sky-300' },
            { label: 'Outdoor Letter', value: stats.outdoor, icon: Mail, accent: 'text-violet-300' },
            { label: 'Both Letters', value: stats.both, icon: CheckCircle2, accent: 'text-emerald-300' },
          ].map((item) => {
            const Icon = item.icon;
            return (
              <div
                key={item.label}
                className="rounded-2xl border border-[#e7c587]/15 bg-[#1b1410]/85 p-4 shadow-md transition hover:border-[#e7c587]/30"
              >
                <div className="flex items-center justify-between text-xs font-medium text-[#bfa98c]">
                  <span>{item.label}</span>
                  <Icon className={`h-4 w-4 ${item.accent}`} />
                </div>
                <div className="mt-2 font-serif text-3xl font-bold text-[#fff5e2]">{item.value}</div>
              </div>
            );
          })}
        </section>

        <section className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
          <div className="flex flex-wrap gap-2">
            {[
              { id: 'all', label: `All (${stats.total})` },
              { id: 'named', label: `Named (${stats.named})` },
              { id: 'both', label: `Both Opened (${stats.both})` },
              { id: 'incomplete', label: 'Incomplete' },
            ].map((tab) => (
              <button
                key={tab.id}
                type="button"
                onClick={() => setFilter(tab.id)}
                className={`rounded-full px-4 py-1.5 text-xs font-semibold transition ${
                  filter === tab.id
                    ? 'bg-[#e9c786] text-[#221509] shadow'
                    : 'border border-[#e7c587]/20 bg-[#1b1410] text-[#d8c6ab] hover:border-[#e7c587]/40 hover:bg-[#261c16]'
                }`}
              >
                {tab.label}
              </button>
            ))}
          </div>
          <div className="relative w-full sm:w-72">
            <Search className="pointer-events-none absolute left-3.5 top-1/2 h-4 w-4 -translate-y-1/2 text-[#b49d80]" />
            <input
              type="text"
              value={query}
              onChange={(e) => setQuery(e.target.value)}
              placeholder="Search visitor name…"
              className="w-full rounded-full border border-[#e7c587]/25 bg-[#1b1410] py-2 pl-10 pr-4 text-sm text-[#fff5e2] placeholder:text-[#8f7b63] focus:border-[#e7c587]/60 focus:outline-none"
            />
          </div>
        </section>

        {/* Mobile cards */}
        <section className="grid gap-3 md:hidden">
          {loading ? (
            <div className="rounded-2xl border border-[#e7c587]/15 bg-[#1b1410] p-6 text-center text-sm text-[#b9a489]">
              Loading visitors…
            </div>
          ) : filtered.length === 0 ? (
            <div className="rounded-2xl border border-[#e7c587]/15 bg-[#1b1410] p-6 text-center text-sm text-[#b9a489]">
              No visitors recorded yet.
            </div>
          ) : (
            filtered.map((v) => {
              const bothDone = v.indoor_letter_opened && v.outdoor_letter_opened;
              const oneDone = v.indoor_letter_opened || v.outdoor_letter_opened;
              return (
                <div
                  key={v.id || v.session_id}
                  className="rounded-2xl border border-[#e7c587]/20 bg-[#1b1410]/90 p-4 space-y-3"
                >
                  <div className="flex items-start justify-between gap-2">
                    <div>
                      <div className="font-serif text-lg font-semibold text-[#fff4de]">
                        {v.visitor_name || (
                          <span className="italic text-[#9c886f]">Entered link (no name yet)</span>
                        )}
                      </div>
                      <div className="mt-0.5 text-xs text-[#ad977c]">
                        {v.device_type || 'Unknown'} · {formatTime(v.entered_at)}
                      </div>
                    </div>
                    {bothDone ? (
                      <span className="rounded-full bg-emerald-500/20 px-2.5 py-1 text-xs font-semibold text-emerald-200">
                        Both Opened
                      </span>
                    ) : oneDone ? (
                      <span className="rounded-full bg-amber-500/20 px-2.5 py-1 text-xs font-medium text-amber-200">
                        1 of 2
                      </span>
                    ) : (
                      <span className="rounded-full bg-white/5 px-2.5 py-1 text-xs text-[#9c886f]">
                        0 of 2
                      </span>
                    )}
                  </div>
                  <div className="flex flex-wrap gap-2">
                    <div className="text-xs text-[#bfa98c] w-full">Indoor Gift Letter:</div>
                    <StatusPill opened={v.indoor_letter_opened} time={v.indoor_letter_opened_at} />
                  </div>
                  <div className="flex flex-wrap gap-2">
                    <div className="text-xs text-[#bfa98c] w-full">Outdoor Meet Letter:</div>
                    <StatusPill opened={v.outdoor_letter_opened} time={v.outdoor_letter_opened_at} />
                  </div>
                  <div className="flex flex-wrap items-center gap-2 text-xs text-[#d8c6ab]">
                    <span className="rounded-full border border-[#e7c587]/20 bg-[#251b15] px-2.5 py-1">
                      Room: <strong className="text-[#fff3dc]">{formatDuration(v.indoor_seconds)}</strong>
                    </span>
                    <span className="rounded-full border border-[#e7c587]/20 bg-[#251b15] px-2.5 py-1">
                      Outside: <strong className="text-[#fff3dc]">{formatDuration(v.outdoor_seconds)}</strong>
                    </span>
                    <span className="rounded-full border border-[#e7c587]/20 bg-[#251b15] px-2.5 py-1">
                      Total: <strong className="text-[#f3d49b]">{formatDuration((v.indoor_seconds || 0) + (v.outdoor_seconds || 0))}</strong>
                    </span>
                  </div>
                  <div className="flex justify-end pt-1">
                    <button
                      type="button"
                      onClick={() => handleDelete(v)}
                      disabled={deletingId === (v.id || v.session_id)}
                      className={`inline-flex items-center gap-1.5 rounded-full px-3 py-1 text-xs font-medium transition ${
                        confirmId === (v.id || v.session_id)
                          ? 'bg-rose-500/25 text-rose-200 border border-rose-400/50'
                          : 'border border-white/10 bg-white/[0.03] text-[#cbb89d] hover:border-rose-400/40 hover:text-rose-200'
                      }`}
                    >
                      <Trash2 className="h-3.5 w-3.5" />
                      {deletingId === (v.id || v.session_id)
                        ? 'Deleting…'
                        : confirmId === (v.id || v.session_id)
                        ? 'Confirm delete'
                        : 'Delete'}
                    </button>
                  </div>
                </div>
              );
            })
          )}
        </section>

        {/* Desktop table */}
        <section className="hidden overflow-hidden rounded-3xl border border-[#e7c587]/20 bg-[#1b1410]/90 shadow-2xl md:block">
          <div className="overflow-x-auto">
            <table className="w-full text-left text-sm">
              <thead className="border-b border-[#e7c587]/15 bg-[#231914] text-[11px] font-semibold uppercase tracking-[0.16em] text-[#d5bc96]">
                <tr>
                  <th className="px-5 py-4">Visitor Name</th>
                  <th className="px-5 py-4">Indoor Gift Letter</th>
                  <th className="px-5 py-4">Outdoor Meet Letter</th>
                  <th className="px-5 py-4">Both Letters</th>
                  <th className="px-5 py-4">Time (Room / Outside)</th>
                  <th className="px-5 py-4">Device</th>
                  <th className="px-5 py-4">Entered At</th>
                  <th className="px-5 py-4 text-right">Action</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-[#e7c587]/10">
                {loading ? (
                  <tr>
                    <td colSpan={8} className="px-5 py-12 text-center text-[#b9a489]">
                      Loading visitors…
                    </td>
                  </tr>
                ) : filtered.length === 0 ? (
                  <tr>
                    <td colSpan={8} className="px-5 py-12 text-center text-[#b9a489]">
                      No visitors recorded yet.
                    </td>
                  </tr>
                ) : (
                  filtered.map((v) => {
                    const bothDone = v.indoor_letter_opened && v.outdoor_letter_opened;
                    const oneDone = v.indoor_letter_opened || v.outdoor_letter_opened;
                    return (
                      <tr key={v.id || v.session_id} className="transition hover:bg-[#241a15]/75">
                        <td className="px-5 py-4 font-medium">
                          {v.visitor_name ? (
                            <span className="font-serif text-base text-[#fff5e2]">
                              {v.visitor_name}
                            </span>
                          ) : (
                            <span className="italic text-[#9c886f]">
                              Entered link (no name yet)
                            </span>
                          )}
                        </td>
                        <td className="px-5 py-4">
                          <StatusPill
                            opened={v.indoor_letter_opened}
                            time={v.indoor_letter_opened_at}
                          />
                        </td>
                        <td className="px-5 py-4">
                          <StatusPill
                            opened={v.outdoor_letter_opened}
                            time={v.outdoor_letter_opened_at}
                          />
                        </td>
                        <td className="px-5 py-4">
                          {bothDone ? (
                            <span className="inline-flex items-center gap-1.5 rounded-full border border-emerald-400/30 bg-emerald-500/20 px-3 py-1 text-xs font-semibold text-emerald-200">
                              <CheckCircle2 className="h-3.5 w-3.5" /> Both Opened
                            </span>
                          ) : oneDone ? (
                            <span className="inline-flex items-center gap-1.5 rounded-full border border-amber-400/30 bg-amber-500/15 px-3 py-1 text-xs font-medium text-amber-200">
                              <Clock className="h-3.5 w-3.5" /> 1 of 2
                            </span>
                          ) : (
                            <span className="inline-flex items-center gap-1.5 rounded-full border border-white/10 bg-white/5 px-3 py-1 text-xs text-[#9c886f]">
                              0 of 2
                            </span>
                          )}
                        </td>
                        <td className="px-5 py-4 text-xs text-[#dfd0b8]">
                          <div className="space-y-0.5">
                            <div>
                              Room: <strong className="text-[#fff5e2]">{formatDuration(v.indoor_seconds)}</strong>
                              {' · '}
                              Outside: <strong className="text-[#fff5e2]">{formatDuration(v.outdoor_seconds)}</strong>
                            </div>
                            <div className="text-[11px] text-[#b49d80]">
                              Total: {formatDuration((v.indoor_seconds || 0) + (v.outdoor_seconds || 0))}
                            </div>
                          </div>
                        </td>
                        <td className="px-5 py-4 text-xs text-[#cbb89d]">
                          <span className="inline-flex items-center gap-1.5">
                            {v.device_type === 'Mobile' ? (
                              <Smartphone className="h-3.5 w-3.5 text-[#e4be7b]" />
                            ) : (
                              <Monitor className="h-3.5 w-3.5 text-[#e4be7b]" />
                            )}
                            {v.device_type || '—'}
                          </span>
                        </td>
                        <td className="px-5 py-4 text-xs text-[#cbb89d]">
                          {formatTime(v.entered_at)}
                        </td>
                        <td className="px-5 py-4 text-right">
                          <button
                            type="button"
                            onClick={() => handleDelete(v)}
                            onBlur={() => setConfirmId((cur) => (cur === (v.id || v.session_id) ? null : cur))}
                            disabled={deletingId === (v.id || v.session_id)}
                            className={`inline-flex items-center gap-1.5 rounded-full px-3 py-1 text-xs font-medium transition ${
                              confirmId === (v.id || v.session_id)
                                ? 'border border-rose-400/50 bg-rose-500/25 text-rose-200'
                                : 'border border-white/10 bg-white/[0.03] text-[#cbb89d] hover:border-rose-400/40 hover:text-rose-200'
                            }`}
                          >
                            <Trash2 className="h-3.5 w-3.5" />
                            {deletingId === (v.id || v.session_id)
                              ? 'Deleting…'
                              : confirmId === (v.id || v.session_id)
                              ? 'Confirm?'
                              : 'Delete'}
                          </button>
                        </td>
                      </tr>
                    );
                  })
                )}
              </tbody>
            </table>
          </div>
        </section>
      </div>
    </div>
  );
}
