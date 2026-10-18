'use client';

import React, { useState, useEffect } from 'react';
import Link from 'next/link';
import { 
    FolderGit2, 
    ArrowRight, 
    ExternalLink, 
    Github, 
    Calendar, 
    Activity, 
    Shield, 
    Sparkles, 
    CheckCircle2, 
    Clock, 
    Terminal 
} from 'lucide-react';
import { dashboardService } from '../../../services/dashboardService';

export default function ProjectsPage() {
    const [projects, setProjects] = useState([]);
    const [loading, setLoading] = useState(true);

    const loadProjects = async () => {
        const data = await dashboardService.getProjects();
        setProjects(data);
        setLoading(false);
    };

    useEffect(() => {
        loadProjects();
    }, []);

    if (loading) {
        return (
            <div className="flex items-center justify-center min-h-[50vh] text-zinc-500 font-mono text-xs flex items-center gap-2">
                <span className="w-2 h-2 rounded-full bg-zinc-400 animate-ping" />
                Loading Portfolio Projects...
            </div>
        );
    }

    const foundationProject = projects.find(p => p.project_type === 'foundation');
    const flagshipProjects = projects.filter(p => p.project_type !== 'foundation');

    return (
        <div className="space-y-8 animate-in fade-in duration-200">
            {/* Header */}
            <div className="pb-6 border-b border-zinc-800/80">
                <h1 className="text-2xl md:text-3xl font-bold text-white tracking-tight flex items-center gap-3">
                    <FolderGit2 size={26} className="text-zinc-200" />
                    Portfolio Projects
                </h1>
                <p className="text-xs md:text-sm text-zinc-400 mt-1 max-w-2xl leading-relaxed">
                    Five flagship projects + one engineering foundation. Every project is engineered to prove real competence, testability, and operational maturity.
                </p>
            </div>

            {/* Foundation Project (Project 0) */}
            {foundationProject && (
                <div className="space-y-3">
                    <div className="flex items-center gap-2 text-xs font-mono text-zinc-400 uppercase tracking-wider">
                        <Shield size={14} className="text-zinc-300" />
                        <span>Foundational Engineering Base</span>
                    </div>

                    <div className="bg-[#111114] border border-zinc-700/80 rounded-2xl p-6 relative overflow-hidden shadow-lg">
                        <div className="flex flex-col lg:flex-row lg:items-center justify-between gap-6">
                            <div className="space-y-2 max-w-3xl">
                                <div className="flex items-center gap-2">
                                    <span className="font-mono text-xs font-semibold px-2 py-0.5 rounded-md bg-zinc-800 text-zinc-200 border border-zinc-700">
                                        Project 0
                                    </span>
                                    <span className="text-xs font-mono text-zinc-400">Software & Data Engineering Core</span>
                                </div>
                                <h2 className="text-lg font-bold text-white tracking-tight">{foundationProject.name}</h2>
                                <p className="text-xs text-zinc-400 leading-relaxed">{foundationProject.summary}</p>
                                
                                <div className="flex items-center gap-3 pt-2 text-[11px] font-mono text-zinc-400">
                                    <span className="text-emerald-400 flex items-center gap-1">
                                        <CheckCircle2 size={12} /> Test Suite Active
                                    </span>
                                    <span>•</span>
                                    <span>P99 &lt; 15ms</span>
                                    <span>•</span>
                                    <span>Modular Typer / Pydantic v2</span>
                                </div>
                            </div>

                            <Link 
                                href={`/engineering/projects/${foundationProject.slug}`}
                                className="px-4 py-2 bg-white hover:bg-zinc-200 text-zinc-950 font-semibold text-xs rounded-xl flex items-center gap-1.5 self-start lg:self-auto shrink-0 shadow-sm active:scale-[0.98] transition-all"
                            >
                                <Terminal size={14} />
                                <span>Project Workspace</span>
                                <ArrowRight size={13} />
                            </Link>
                        </div>
                    </div>
                </div>
            )}

            {/* Five Flagship Projects */}
            <div className="space-y-4 pt-2">
                <div className="flex items-center justify-between">
                    <span className="text-xs font-mono text-zinc-400 uppercase tracking-wider">
                        Five Demonstrable Flagship Projects
                    </span>
                    <span className="text-xs font-mono text-zinc-400">
                        {flagshipProjects.filter(p => p.status === 'completed').length} / 5 Shipped
                    </span>
                </div>

                <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-5">
                    {flagshipProjects.map((p, index) => (
                        <div 
                            key={p.id}
                            className="bg-[#111114] border border-zinc-800/80 hover:border-zinc-700 rounded-2xl p-5 flex flex-col justify-between transition-all duration-200 hover:shadow-lg group"
                        >
                            <div>
                                <div className="flex items-center justify-between gap-2 mb-3">
                                    <span className="font-mono text-[11px] font-semibold px-2 py-0.5 rounded-lg bg-zinc-900 text-zinc-300 border border-zinc-800">
                                        Flagship #{index + 1}
                                    </span>
                                    <span className={`text-[10px] font-mono px-2 py-0.5 rounded-full capitalize ${
                                        p.status === 'in_progress' ? 'bg-zinc-800 text-zinc-200 border border-zinc-700' :
                                        p.status === 'completed' ? 'bg-emerald-500/10 text-emerald-400 border border-emerald-500/20' :
                                        'bg-zinc-900 text-zinc-400'
                                    }`}>
                                        {p.status.replace('_', ' ')}
                                    </span>
                                </div>

                                <h3 className="text-sm font-semibold text-white tracking-tight mb-2 line-clamp-1 group-hover:text-zinc-200 transition-colors">
                                    {p.name}
                                </h3>
                                <p className="text-[11px] text-zinc-400 line-clamp-3 leading-relaxed mb-4">
                                    {p.problem_statement}
                                </p>

                                {/* Scope snippets */}
                                <div className="space-y-1.5 mb-4">
                                    <div className="text-[10px] font-mono text-zinc-500 uppercase tracking-wider">Key Capabilities:</div>
                                    {p.scope?.slice(0, 2).map((s, idx) => (
                                        <div key={idx} className="text-[11px] text-zinc-300 truncate flex items-center gap-1.5">
                                            <span className="text-zinc-400">▪</span> {s}
                                        </div>
                                    ))}
                                </div>
                            </div>

                            <div className="pt-3 border-t border-zinc-800/80 flex items-center justify-between text-xs">
                                <span className="text-[10px] text-zinc-500 font-mono">
                                    Target: {p.target_date || 'Month ' + (index * 2 + 3)}
                                </span>

                                <Link 
                                    href={`/engineering/projects/${p.slug}`}
                                    className="text-[11px] text-zinc-300 hover:text-white font-medium flex items-center gap-1 transition-colors"
                                >
                                    Workspace <ArrowRight size={12} />
                                </Link>
                            </div>
                        </div>
                    ))}
                </div>
            </div>
        </div>
    );
}
