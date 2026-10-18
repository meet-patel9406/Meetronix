'use client';

import React, { useState, useEffect } from 'react';
import Link from 'next/link';
import { 
    Map, 
    CheckCircle2, 
    Clock, 
    AlertCircle, 
    ArrowRight, 
    ShieldCheck, 
    FolderGit2,
    Briefcase,
    Sparkles,
    ChevronRight,
    Target
} from 'lucide-react';
import { dashboardService } from '../../../services/dashboardService';
import CustomSelect from '../components/CustomSelect';

export default function RoadmapPage() {
    const [months, setMonths] = useState([]);
    const [loading, setLoading] = useState(true);

    const loadMonths = async () => {
        const data = await dashboardService.getMonths();
        setMonths(data);
        setLoading(false);
    };

    useEffect(() => {
        loadMonths();
    }, []);

    const handleStatusChange = async (monthId, newStatus) => {
        await dashboardService.updateMonth(monthId, { status: newStatus });
        loadMonths();
    };

    if (loading) {
        return (
            <div className="flex items-center justify-center min-h-[50vh]">
                <div className="text-zinc-500 font-mono text-xs flex items-center gap-2">
                    <span className="w-2 h-2 rounded-full bg-zinc-400 animate-ping" />
                    Loading 12-Month Roadmap...
                </div>
            </div>
        );
    }

    const phases = [
        { name: 'Phase 1: Software & Systems Foundations', monthsRange: [1, 2], description: 'Production Python, test automation, packaging, Docker, and SQL.' },
        { name: 'Phase 2: Tabular ML & Inference Architecture', monthsRange: [3, 4], description: 'Feature pipelines, validation strategies, FastAPI microservices, and metrics.' },
        { name: 'Phase 3: Deep Learning, Vision & Transformers', monthsRange: [5, 7], description: 'PyTorch fundamentals, custom Datasets, embeddings, and Hugging Face.' },
        { name: 'Phase 4: LLM Engineering, RAG & Fine-Tuning', monthsRange: [8, 9], description: 'Vector retrieval, evaluation frameworks, prompt caching, and LoRA/QLoRA.' },
        { name: 'Phase 5: Model Optimization, Scale & Capstone', monthsRange: [10, 12], description: 'ONNX/TensorRT, distributed training, production hardening, and portfolio launch.' }
    ];

    return (
        <div className="space-y-8 animate-in fade-in duration-200">
            {/* Header */}
            <div className="flex flex-col md:flex-row md:items-center justify-between gap-4 pb-6 border-b border-zinc-800/80">
                <div>
                    <h1 className="text-2xl md:text-3xl font-bold text-white tracking-tight flex items-center gap-3">
                        <Map size={26} className="text-zinc-200" />
                        12-Month AI/ML Engineering Path
                    </h1>
                    <p className="text-xs md:text-sm text-zinc-400 mt-1 max-w-3xl leading-relaxed">
                        A rigorous, project-first trajectory focused on demonstrable software and ML engineering skills. Every month features concrete deliverables, just-in-time theory, exit gates, and portfolio evidence.
                    </p>
                </div>

                <div className="flex items-center gap-2 text-xs font-mono text-zinc-400 bg-zinc-900 px-3 py-1.5 rounded-xl border border-zinc-800">
                    <span className="text-white font-semibold">{months.filter(m => m.status === 'completed').length} / 12</span>
                    <span>Months Shipped</span>
                </div>
            </div>

            {/* Curriculum Phases */}
            <div className="space-y-10">
                {phases.map((phase, pIdx) => {
                    const phaseMonths = months.filter(
                        m => m.month_number >= phase.monthsRange[0] && m.month_number <= phase.monthsRange[1]
                    );

                    return (
                        <div key={pIdx} className="space-y-4">
                            {/* Phase Title Header */}
                            <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-2 pb-2 border-b border-zinc-800/60">
                                <div>
                                    <h2 className="text-sm font-semibold text-zinc-200 tracking-tight flex items-center gap-2">
                                        <span className="w-2 h-2 rounded-full bg-zinc-400" />
                                        {phase.name}
                                    </h2>
                                    <p className="text-[11px] text-zinc-400 mt-0.5">{phase.description}</p>
                                </div>
                                <span className="text-[10px] font-mono text-zinc-400 bg-zinc-900 px-2 py-0.5 rounded-md border border-zinc-800">
                                    Months {phase.monthsRange[0]}–{phase.monthsRange[1]}
                                </span>
                            </div>

                            {/* Month Cards Grid */}
                            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-5">
                                {phaseMonths.map((m) => {
                                    const isCompleted = m.status === 'completed';
                                    const isInProgress = m.status === 'in_progress';
                                    const isBlocked = m.status === 'blocked';

                                    return (
                                        <div 
                                            key={m.id}
                                            className={`
                                                bg-[#111114] border rounded-2xl p-5 flex flex-col justify-between transition-all duration-200 hover:border-zinc-700 hover:shadow-lg
                                                ${isInProgress ? 'border-zinc-500 shadow-md shadow-black/40' : 
                                                  isCompleted ? 'border-emerald-500/30' : 
                                                  isBlocked ? 'border-rose-500/30' : 
                                                  'border-zinc-800/80'}
                                            `}
                                        >
                                            <div>
                                                {/* Top Badges */}
                                                <div className="flex items-center justify-between gap-2 mb-3">
                                                    <span className="font-mono text-[11px] font-semibold px-2 py-0.5 rounded-lg bg-zinc-900 text-zinc-300 border border-zinc-800">
                                                        Month {m.month_number < 10 ? `0${m.month_number}` : m.month_number}
                                                    </span>

                                                    <CustomSelect
                                                        value={m.status}
                                                        onChange={(newStatus) => handleStatusChange(m.id, newStatus)}
                                                        options={[
                                                            { value: 'not_started', label: 'Not Started', dot: 'bg-zinc-500' },
                                                            { value: 'in_progress', label: 'In Progress', dot: 'bg-amber-400' },
                                                            { value: 'completed', label: 'Completed', dot: 'bg-emerald-400' },
                                                            { value: 'blocked', label: 'Blocked', dot: 'bg-rose-400' },
                                                            { value: 'skipped', label: 'Skipped', dot: 'bg-zinc-600' }
                                                        ]}
                                                        size="sm"
                                                        align="right"
                                                    />
                                                </div>

                                                {/* Title & Theme */}
                                                <h3 className="text-sm font-semibold text-white tracking-tight mb-1.5 line-clamp-1">
                                                    {m.title}
                                                </h3>
                                                <p className="text-[11px] text-zinc-400 line-clamp-2 leading-relaxed mb-4">
                                                    {m.objective}
                                                </p>

                                                {/* Deliverables summary */}
                                                <div className="space-y-1.5 mb-4">
                                                    <div className="text-[10px] font-mono text-zinc-500 uppercase tracking-wider">Core Deliverables:</div>
                                                    {m.deliverables?.slice(0, 2).map((d, i) => (
                                                        <div key={i} className="text-[11px] text-zinc-300 flex items-start gap-1.5">
                                                            <span className="text-zinc-400 text-xs">▸</span>
                                                            <span className="line-clamp-1">{d}</span>
                                                        </div>
                                                    ))}
                                                </div>

                                                {/* Exit Gate Summary */}
                                                <div className="p-3 rounded-xl bg-zinc-900 border border-zinc-800 text-[11px] text-zinc-300 mb-4">
                                                    <div className="flex items-center gap-1.5 text-[10px] font-mono text-amber-400 font-semibold mb-1">
                                                        <ShieldCheck size={12} /> Exit Gate:
                                                    </div>
                                                    <div className="line-clamp-2 text-zinc-400 text-[11px]">{m.exit_gate}</div>
                                                </div>
                                            </div>

                                            {/* Bottom Card Footer */}
                                            <div className="pt-3 border-t border-zinc-800/80 flex items-center justify-between text-xs">
                                                <div className="flex items-center gap-1.5 text-zinc-400 font-mono text-[10px]">
                                                    <FolderGit2 size={12} />
                                                    <span>{m.project_slugs?.join(', ') || 'Core'}</span>
                                                </div>

                                                <Link 
                                                    href={`/engineering/roadmap/${m.month_number}`}
                                                    className="text-[11px] text-zinc-200 hover:text-white font-medium flex items-center gap-1 transition-colors"
                                                >
                                                    Workspace <ArrowRight size={12} />
                                                </Link>
                                            </div>
                                        </div>
                                    );
                                })}
                            </div>
                        </div>
                    );
                })}
            </div>
        </div>
    );
}
