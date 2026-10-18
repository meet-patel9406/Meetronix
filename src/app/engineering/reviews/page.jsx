'use client';

import React, { useState, useEffect } from 'react';
import { 
    CalendarCheck, 
    Plus, 
    Save, 
    CheckCircle2, 
    AlertTriangle, 
    Sparkles, 
    Clock,
    X,
    TrendingUp
} from 'lucide-react';
import { dashboardService } from '../../../services/dashboardService';

export default function ReviewsPage() {
    const [reviews, setReviews] = useState([]);
    const [isCreateOpen, setIsCreateOpen] = useState(false);

    // Review form
    const [weekStart, setWeekStart] = useState(new Date().toISOString().split('T')[0]);
    const [shipped, setShipped] = useState('');
    const [failures, setFailures] = useState('');
    const [usefulConcept, setUsefulConcept] = useState('');
    const [blockers, setBlockers] = useState('');
    const [nextWeek, setNextWeek] = useState('');
    const [hours, setHours] = useState(15);
    const [sustainability, setSustainability] = useState('Sustainable pacing; focus high');

    const loadReviews = async () => {
        const data = await dashboardService.getWeeklyReviews();
        setReviews(data);
    };

    useEffect(() => {
        loadReviews();

        const handleDataChange = () => loadReviews();
        window.addEventListener('dashboard_data_changed', handleDataChange);
        return () => window.removeEventListener('dashboard_data_changed', handleDataChange);
    }, []);

    const handleCreateReview = async (e) => {
        e.preventDefault();
        await dashboardService.saveWeeklyReview({
            week_start: weekStart,
            shipped_outcomes: shipped.split('\n').map(s => s.trim()).filter(Boolean),
            failures_and_causes: failures,
            useful_concept: usefulConcept,
            blockers: blockers.split('\n').map(s => s.trim()).filter(Boolean),
            next_week_outcomes: nextWeek.split('\n').map(s => s.trim()).filter(Boolean),
            time_spent_minutes: (Number(hours) || 15) * 60,
            sustainability_note: sustainability
        });

        setIsCreateOpen(false);
        setShipped('');
        setFailures('');
        setUsefulConcept('');
        setNextWeek('');
        loadReviews();
        window.dispatchEvent(new CustomEvent('dashboard_data_changed'));
    };

    return (
        <div className="space-y-6 animate-in fade-in duration-200">
            {/* Header */}
            <div className="flex flex-col md:flex-row md:items-center justify-between gap-4 pb-6 border-b border-zinc-800/80">
                <div>
                    <h1 className="text-2xl md:text-3xl font-bold text-zinc-100 tracking-tight flex items-center gap-3">
                        <CalendarCheck size={26} className="text-zinc-100" />
                        Weekly Engineering Retrospectives
                    </h1>
                    <p className="text-xs md:text-sm text-zinc-400 mt-1 max-w-2xl leading-relaxed">
                        Reflect every Sunday on shipped deliverables, root-cause failures, demonstrated skills, and commitments for the coming week.
                    </p>
                </div>

                <button 
                    onClick={() => setIsCreateOpen(true)}
                    className="px-4 py-2 bg-white hover:bg-zinc-200 text-zinc-950 font-semibold text-xs rounded-xl flex items-center gap-1.5 shadow-sm active:scale-[0.98] transition-all self-start md:self-auto"
                >
                    <Plus size={14} /> New Weekly Review
                </button>
            </div>

            {/* Past Reviews List */}
            <div className="space-y-4">
                {reviews.length === 0 ? (
                    <div className="p-12 text-center text-xs text-zinc-500 bg-[#111114] rounded-2xl border border-zinc-800/80">
                        No reviews recorded yet. Run your first weekly review on Sunday to track shipped velocity.
                    </div>
                ) : (
                    reviews.map(rev => (
                        <div key={rev.id} className="bg-[#111114] border border-zinc-800/80 hover:border-zinc-700/80 rounded-2xl p-6 space-y-4 transition-all shadow-sm">
                            <div className="flex items-center justify-between pb-3 border-b border-zinc-800/60">
                                <div className="flex items-center gap-2.5">
                                    <span className="font-mono text-xs font-semibold px-2.5 py-0.5 rounded-lg bg-emerald-500/10 text-emerald-400 border border-emerald-500/20">
                                        Week of {rev.week_start}
                                    </span>
                                </div>
                                <span className="text-[11px] font-mono text-zinc-400 flex items-center gap-1.5">
                                    <Clock size={12} className="text-zinc-500" />
                                    {Math.round((rev.time_spent_minutes || 0) / 60)} hrs focused execution
                                </span>
                            </div>

                            <div className="grid grid-cols-1 md:grid-cols-2 gap-4 text-xs">
                                {/* Shipped */}
                                <div className="space-y-1.5 p-3 rounded-xl bg-zinc-900/60 border border-zinc-800/60">
                                    <div className="text-[11px] font-mono text-emerald-400 font-semibold uppercase flex items-center gap-1 mb-1">
                                        <CheckCircle2 size={12} /> Shipped Outcomes:
                                    </div>
                                    <ul className="space-y-1 text-zinc-300">
                                        {rev.shipped_outcomes?.map((s, i) => (
                                             <li key={i} className="flex items-start gap-1.5">
                                                <span className="text-emerald-400 font-bold">▸</span> {s}
                                            </li>
                                        ))}
                                    </ul>
                                </div>

                                {/* Next Week */}
                                <div className="space-y-1.5 p-3 rounded-xl bg-zinc-900/60 border border-zinc-800/60">
                                    <div className="text-[11px] font-mono text-zinc-300 font-semibold uppercase flex items-center gap-1 mb-1">
                                        <Sparkles size={12} className="text-zinc-400" /> Next Week's 1–3 Deliverables:
                                    </div>
                                    <ul className="space-y-1 text-zinc-300">
                                        {rev.next_week_outcomes?.map((nw, i) => (
                                            <li key={i} className="flex items-start gap-1.5">
                                                <span className="text-zinc-400 font-bold">▸</span> {nw}
                                            </li>
                                        ))}
                                    </ul>
                                </div>
                            </div>

                            {rev.useful_concept && (
                                <div className="p-3 bg-zinc-900/80 border border-zinc-800 rounded-xl text-xs">
                                    <span className="text-amber-400 font-semibold">Key Concept Learned: </span>
                                    <span className="text-zinc-300">{rev.useful_concept}</span>
                                </div>
                            )}

                            {rev.failures_and_causes && (
                                <div className="p-3 bg-rose-500/[0.04] border border-rose-500/20 rounded-xl text-xs">
                                    <span className="text-rose-400 font-semibold">Failures &amp; Root Causes: </span>
                                    <span className="text-zinc-300">{rev.failures_and_causes}</span>
                                </div>
                            )}
                        </div>
                    ))
                )}
            </div>

            {/* Create Review Modal */}
            {isCreateOpen && (
                <div className="fixed inset-0 z-50 bg-black/80 backdrop-blur-md flex items-center justify-center p-4 animate-in fade-in duration-150">
                    <div className="bg-[#111114] border border-zinc-800 rounded-2xl max-w-xl w-full p-6 shadow-2xl max-h-[90vh] overflow-y-auto space-y-4">
                        <div className="flex items-center justify-between pb-3 border-b border-zinc-800/80">
                            <h2 className="font-semibold text-zinc-100 text-sm">
                                Log Weekly Engineering Retrospective
                            </h2>
                            <button 
                                onClick={() => setIsCreateOpen(false)}
                                className="text-zinc-500 hover:text-zinc-300 p-1"
                            >
                                <X size={16} />
                            </button>
                        </div>

                        <form onSubmit={handleCreateReview} className="space-y-4">
                            <div className="grid grid-cols-2 gap-3">
                                <div>
                                    <label className="block text-xs font-medium text-zinc-300 mb-1.5">Week Start Date</label>
                                    <input 
                                        type="date" 
                                        required
                                        value={weekStart}
                                        onChange={(e) => setWeekStart(e.target.value)}
                                        className="w-full bg-zinc-900 border border-zinc-700/80 rounded-xl px-3 py-2 text-xs text-zinc-200 focus:outline-none focus:border-zinc-400"
                                    />
                                </div>
                                <div>
                                    <label className="block text-xs font-medium text-zinc-300 mb-1.5">Hours Focused</label>
                                    <input 
                                        type="number"
                                        value={hours}
                                        onChange={(e) => setHours(e.target.value)}
                                        className="w-full bg-zinc-900 border border-zinc-700/80 rounded-xl px-3 py-2 text-xs text-zinc-200 focus:outline-none focus:border-zinc-400"
                                    />
                                </div>
                            </div>

                            <div>
                                <label className="block text-xs font-medium text-zinc-300 mb-1.5">Shipped Outcomes (One per line) *</label>
                                <textarea 
                                    rows={3}
                                    required
                                    value={shipped}
                                    onChange={(e) => setShipped(e.target.value)}
                                    placeholder="e.g. Ingestion CLI with pytest tests passing&#10;Model evaluation card draft"
                                    className="w-full bg-zinc-900 border border-zinc-700/80 rounded-xl px-3.5 py-2 text-xs text-zinc-100 placeholder-zinc-500 focus:outline-none focus:border-zinc-400"
                                />
                            </div>

                            <div>
                                <label className="block text-xs font-medium text-zinc-300 mb-1.5">What failed and what was the root cause?</label>
                                <textarea 
                                    rows={2}
                                    value={failures}
                                    onChange={(e) => setFailures(e.target.value)}
                                    placeholder="Analyze the failure mode rather than blaming tools..."
                                    className="w-full bg-zinc-900 border border-zinc-700/80 rounded-xl px-3.5 py-2 text-xs text-zinc-100 placeholder-zinc-500 focus:outline-none focus:border-zinc-400"
                                />
                            </div>

                            <div>
                                <label className="block text-xs font-medium text-zinc-300 mb-1.5">Most useful concept learned</label>
                                <input 
                                    type="text" 
                                    value={usefulConcept}
                                    onChange={(e) => setUsefulConcept(e.target.value)}
                                    placeholder="e.g. Scikit-learn Pipeline prevents data leakage on fit"
                                    className="w-full bg-zinc-900 border border-zinc-700/80 rounded-xl px-3.5 py-2 text-xs text-zinc-100 placeholder-zinc-500 focus:outline-none focus:border-zinc-400"
                                />
                            </div>

                            <div>
                                <label className="block text-xs font-medium text-zinc-300 mb-1.5">Next week's 1–3 specific deliverables *</label>
                                <textarea 
                                    rows={2}
                                    required
                                    value={nextWeek}
                                    onChange={(e) => setNextWeek(e.target.value)}
                                    placeholder="e.g. Train baseline model with 5-fold cross-validation&#10;Expose FastAPI prediction endpoint"
                                    className="w-full bg-zinc-900 border border-zinc-700/80 rounded-xl px-3.5 py-2 text-xs text-zinc-100 placeholder-zinc-500 focus:outline-none focus:border-zinc-400"
                                />
                            </div>

                            <div className="flex justify-end gap-2.5 pt-3 border-t border-zinc-800/80">
                                <button 
                                    type="button" 
                                    onClick={() => setIsCreateOpen(false)}
                                    className="px-4 py-2 rounded-xl text-xs text-zinc-400 hover:text-zinc-200"
                                >
                                    Cancel
                                </button>
                                <button 
                                    type="submit" 
                                    className="px-4 py-2 rounded-xl text-xs bg-white hover:bg-zinc-200 text-zinc-950 font-semibold shadow-sm transition-all"
                                >
                                    Save Weekly Review
                                </button>
                            </div>
                        </form>
                    </div>
                </div>
            )}
        </div>
    );
}
