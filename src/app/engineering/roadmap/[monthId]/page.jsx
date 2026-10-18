'use client';

import React, { useState, useEffect } from 'react';
import Link from 'next/link';
import { useParams } from 'next/navigation';
import { 
    ArrowLeft, 
    CheckCircle2, 
    Circle, 
    ShieldCheck, 
    BookOpen, 
    CheckSquare, 
    FileText, 
    Briefcase, 
    AlertTriangle,
    Save,
    Check,
    FolderGit2
} from 'lucide-react';
import { dashboardService } from '../../../../services/dashboardService';
import CustomSelect from '../../components/CustomSelect';

export default function MonthDetailPage() {
    const params = useParams();
    const monthNumber = params.monthId;
    const [month, setMonth] = useState(null);
    const [notes, setNotes] = useState('');
    const [status, setStatus] = useState('not_started');
    const [skipReason, setSkipReason] = useState('');
    const [blockerNote, setBlockerNote] = useState('');
    const [savedNotice, setSavedNotice] = useState(false);

    const loadMonth = async () => {
        const m = await dashboardService.getMonth(monthNumber);
        if (m) {
            setMonth(m);
            setStatus(m.status || 'not_started');
            setNotes(m.notes || '');
            setSkipReason(m.skip_reason || '');
            setBlockerNote(m.blocker_note || '');
        }
    };

    useEffect(() => {
        loadMonth();
    }, [monthNumber]);

    const handleSave = async () => {
        if (!month) return;
        await dashboardService.updateMonth(month.id, {
            status,
            notes,
            skip_reason: skipReason,
            blocker_note: blockerNote
        });
        setSavedNotice(true);
        setTimeout(() => setSavedNotice(false), 2000);
        loadMonth();
        window.dispatchEvent(new CustomEvent('dashboard_data_changed'));
    };

    if (!month) {
        return (
            <div className="flex items-center justify-center min-h-[50vh] text-zinc-500 font-mono text-xs">
                Month {monthNumber} not found.
            </div>
        );
    }

    return (
        <div className="space-y-7 animate-in fade-in duration-200">
            {/* Top Navigation */}
            <div className="flex items-center justify-between pb-4 border-b border-zinc-800/80">
                <Link 
                    href="/engineering/roadmap" 
                    className="text-xs text-zinc-400 hover:text-white flex items-center gap-1.5 transition-colors font-mono"
                >
                    <ArrowLeft size={14} /> Back to 12-Month Roadmap
                </Link>

                <div className="flex items-center gap-3">
                    {savedNotice && (
                        <span className="text-xs text-emerald-400 font-mono animate-in fade-in flex items-center gap-1">
                            <Check size={13} /> Changes Saved
                        </span>
                    )}
                    <button 
                        onClick={handleSave}
                        className="px-4 py-1.5 rounded-xl bg-white hover:bg-zinc-200 text-zinc-950 font-semibold text-xs flex items-center gap-1.5 shadow-sm active:scale-[0.98] transition-all"
                    >
                        <Save size={14} /> Save Workspace
                    </button>
                </div>
            </div>

            {/* Header Lockup */}
            <div className="bg-[#111114] border border-zinc-800/80 rounded-2xl p-6 shadow-sm">
                <div className="flex flex-col md:flex-row md:items-center justify-between gap-4 mb-4">
                    <div className="flex items-center gap-2.5">
                        <span className="font-mono text-xs font-semibold px-2.5 py-1 rounded-md bg-zinc-800 text-zinc-200 border border-zinc-700">
                            Month {month.month_number} Workspace
                        </span>
                        <span className="text-zinc-500 text-xs font-mono">• Milestone #{month.month_number}</span>
                    </div>

                    <div className="flex items-center gap-2.5">
                        <label className="text-xs text-zinc-400 font-medium">Milestone Status:</label>
                        <CustomSelect
                            value={status}
                            onChange={(newStatus) => setStatus(newStatus)}
                            options={[
                                { value: 'not_started', label: 'Not Started', dot: 'bg-zinc-500' },
                                { value: 'in_progress', label: 'In Progress', dot: 'bg-amber-400' },
                                { value: 'review', label: 'In Review', dot: 'bg-zinc-300' },
                                { value: 'completed', label: 'Completed', dot: 'bg-emerald-400' },
                                { value: 'blocked', label: 'Blocked', dot: 'bg-rose-400' },
                                { value: 'skipped', label: 'Skipped', dot: 'bg-zinc-600' }
                            ]}
                            size="md"
                        />
                    </div>
                </div>

                <h1 className="text-xl md:text-2xl font-bold text-white tracking-tight">{month.title}</h1>
                <p className="text-xs md:text-sm text-zinc-400 mt-2 leading-relaxed max-w-4xl">{month.objective}</p>

                {status === 'skipped' && (
                    <div className="mt-4 p-3 bg-zinc-900 border border-zinc-700/60 rounded-xl">
                        <label className="block text-xs font-semibold text-zinc-300 mb-1">Reason for Skipping:</label>
                        <input 
                            type="text"
                            value={skipReason}
                            onChange={(e) => setSkipReason(e.target.value)}
                            placeholder="State reason why this milestone was deferred or skipped..."
                            className="w-full bg-zinc-950 border border-zinc-800 rounded-lg px-3 py-1.5 text-xs text-zinc-200 focus:outline-none focus:border-zinc-400"
                        />
                    </div>
                )}

                {status === 'blocked' && (
                    <div className="mt-4 p-3 bg-rose-500/10 border border-rose-500/20 rounded-xl">
                        <label className="block text-xs font-semibold text-rose-300 mb-1">Active Blocker Description:</label>
                        <input 
                            type="text"
                            value={blockerNote}
                            onChange={(e) => setBlockerNote(e.target.value)}
                            placeholder="What technical hurdle or theory is blocking progress?"
                            className="w-full bg-zinc-950 border border-rose-500/30 rounded-lg px-3 py-1.5 text-xs text-zinc-100 focus:outline-none focus:border-rose-400"
                        />
                    </div>
                )}
            </div>

            {/* Core Working Sections Grid */}
            <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
                
                {/* 1. Deliverables Checklist */}
                <div className="bg-[#111114] border border-zinc-800/80 rounded-2xl p-5 space-y-4">
                    <div className="flex items-center gap-2 pb-2.5 border-b border-zinc-800/80 text-sm font-semibold text-white">
                        <CheckSquare size={16} className="text-zinc-300" />
                        <span>Core Deliverables</span>
                    </div>
                    <div className="space-y-2.5">
                        {month.deliverables?.map((d, i) => (
                            <div key={i} className="p-3 bg-zinc-900/60 border border-zinc-800/60 rounded-xl flex items-start gap-2.5 text-xs">
                                <span className="text-zinc-400 font-mono text-xs mt-0.5">0{i+1}</span>
                                <span className="text-zinc-200 leading-relaxed">{d}</span>
                            </div>
                        ))}
                    </div>
                </div>

                {/* 2. Acceptance Criteria */}
                <div className="bg-[#111114] border border-zinc-800/80 rounded-2xl p-5 space-y-4">
                    <div className="flex items-center gap-2 pb-2.5 border-b border-zinc-800/80 text-sm font-semibold text-white">
                        <ShieldCheck size={16} className="text-emerald-400" />
                        <span>Acceptance Criteria</span>
                    </div>
                    <div className="space-y-2.5">
                        {month.acceptance_criteria?.map((c, i) => (
                            <div key={i} className="p-3 bg-emerald-500/[0.03] border border-emerald-500/10 rounded-xl flex items-start gap-2.5 text-xs">
                                <CheckCircle2 size={14} className="text-emerald-400 shrink-0 mt-0.5" />
                                <span className="text-zinc-200 leading-relaxed">{c}</span>
                            </div>
                        ))}
                    </div>
                </div>

                {/* 3. Just-In-Time Concepts */}
                <div className="bg-[#111114] border border-zinc-800/80 rounded-2xl p-5 space-y-4">
                    <div className="flex items-center gap-2 pb-2.5 border-b border-zinc-800/80 text-sm font-semibold text-white">
                        <BookOpen size={16} className="text-amber-400" />
                        <span>Just-In-Time Concepts</span>
                    </div>
                    <div className="flex flex-wrap gap-2">
                        {month.just_in_time_concepts?.map((concept, i) => (
                            <span 
                                key={i} 
                                className="px-3 py-1.5 bg-zinc-900 border border-zinc-800 rounded-lg text-xs text-zinc-300 font-mono"
                            >
                                {concept}
                            </span>
                        ))}
                    </div>
                </div>

                {/* 4. Evidence & Career Action */}
                <div className="bg-[#111114] border border-zinc-800/80 rounded-2xl p-5 space-y-4">
                    <div className="flex items-center gap-2 pb-2.5 border-b border-zinc-800/80 text-sm font-semibold text-white">
                        <Briefcase size={16} className="text-zinc-300" />
                        <span>Evidence & Career Action</span>
                    </div>

                    <div className="space-y-3">
                        <div>
                            <div className="text-[11px] font-mono text-zinc-500 uppercase mb-2">Publishable Artifacts:</div>
                            <ul className="space-y-1 text-xs text-zinc-300">
                                {month.evidence_to_publish?.map((ev, i) => (
                                    <li key={i} className="flex items-center gap-2">
                                        <span className="text-zinc-400">▪</span> {ev}
                                    </li>
                                ))}
                            </ul>
                        </div>

                        <div className="pt-2 border-t border-zinc-800/60">
                            <div className="text-[11px] font-mono text-zinc-500 uppercase mb-1">Target Market Career Action:</div>
                            <p className="text-xs text-zinc-400 leading-relaxed">{month.career_portfolio_action}</p>
                        </div>
                    </div>
                </div>
            </div>

            {/* Exit Gate Banner */}
            <div className="p-5 bg-gradient-to-r from-amber-500/10 via-[#111114] to-[#111114] border border-amber-500/20 rounded-2xl space-y-2">
                <div className="flex items-center gap-2 text-xs font-semibold text-amber-400 uppercase tracking-wider">
                    <ShieldCheck size={16} />
                    <span>Month Exit Gate Verification</span>
                </div>
                <p className="text-xs text-zinc-200 leading-relaxed font-mono">
                    &ldquo;{month.exit_gate}&rdquo;
                </p>
                <div className="text-[11px] text-zinc-500">
                    Only mark this milestone completed once you can independently defend this requirement without consulting tutorials.
                </div>
            </div>

            {/* Notes & Working Scratchpad */}
            <div className="bg-[#111114] border border-zinc-800/80 rounded-2xl p-5 space-y-3">
                <div className="flex items-center gap-2 text-sm font-semibold text-white">
                    <FileText size={16} className="text-zinc-300" />
                    <span>Engineering Notes & Progress Reflection</span>
                </div>
                <textarea 
                    rows={4}
                    value={notes}
                    onChange={(e) => setNotes(e.target.value)}
                    placeholder="Document implementation decisions, command run outputs, benchmark results, or test outcomes for this month..."
                    className="w-full bg-zinc-900 border border-zinc-700/80 rounded-xl p-3.5 text-xs text-zinc-100 placeholder-zinc-500 focus:outline-none focus:border-zinc-400"
                />
                <div className="flex justify-end">
                    <button 
                        onClick={handleSave}
                        className="px-4 py-2 rounded-xl bg-white hover:bg-zinc-200 text-zinc-950 font-semibold text-xs flex items-center gap-1.5 shadow-sm transition-all"
                    >
                        <Save size={14} /> Save Notes
                    </button>
                </div>
            </div>
        </div>
    );
}
