'use client';

import React, { useState, useEffect } from 'react';
import Link from 'next/link';
import { useParams } from 'next/navigation';
import { 
    ArrowLeft, 
    FolderGit2, 
    Save, 
    Github, 
    ExternalLink, 
    FileCode, 
    ShieldAlert, 
    Target,
    Activity,
    BookOpen,
    Check
} from 'lucide-react';
import { dashboardService } from '../../../../services/dashboardService';
import CustomSelect from '../../components/CustomSelect';

export default function ProjectDetailPage() {
    const params = useParams();
    const slug = params.projectId;
    const [project, setProject] = useState(null);
    const [status, setStatus] = useState('not_started');
    const [repoUrl, setRepoUrl] = useState('');
    const [demoUrl, setDemoUrl] = useState('');
    const [archUrl, setArchUrl] = useState('');
    const [reflection, setReflection] = useState('');
    const [savedNotice, setSavedNotice] = useState(false);

    const loadProject = async () => {
        const p = await dashboardService.getProject(slug);
        if (p) {
            setProject(p);
            setStatus(p.status || 'not_started');
            setRepoUrl(p.repository_url || '');
            setDemoUrl(p.demo_url || '');
            setArchUrl(p.architecture_url || '');
            setReflection(p.reflection || '');
        }
    };

    useEffect(() => {
        loadProject();
    }, [slug]);

    const handleSave = async () => {
        if (!project) return;
        await dashboardService.updateProject(project.id, {
            status,
            repository_url: repoUrl,
            demo_url: demoUrl,
            architecture_url: archUrl,
            reflection
        });
        setSavedNotice(true);
        setTimeout(() => setSavedNotice(false), 2000);
        loadProject();
        window.dispatchEvent(new CustomEvent('dashboard_data_changed'));
    };

    if (!project) {
        return (
            <div className="flex items-center justify-center min-h-[50vh] text-zinc-500 font-mono text-xs">
                Project &ldquo;{slug}&rdquo; not found.
            </div>
        );
    }

    return (
        <div className="space-y-7 animate-in fade-in duration-200">
            {/* Header Navigation */}
            <div className="flex items-center justify-between pb-4 border-b border-zinc-800/80">
                <Link 
                    href="/engineering/projects" 
                    className="text-xs text-zinc-400 hover:text-white flex items-center gap-1.5 transition-colors font-mono"
                >
                    <ArrowLeft size={14} /> Back to Projects Catalog
                </Link>

                <div className="flex items-center gap-3">
                    {savedNotice && (
                        <span className="text-xs text-emerald-400 font-mono animate-in fade-in flex items-center gap-1">
                            <Check size={13} /> Project Saved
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

            {/* Project Hero Workspace */}
            <div className="bg-[#111114] border border-zinc-800/80 rounded-2xl p-6 shadow-sm">
                <div className="flex flex-col md:flex-row md:items-center justify-between gap-4 mb-4">
                    <div className="flex items-center gap-2">
                        <span className="font-mono text-xs font-semibold px-2.5 py-1 rounded-md bg-zinc-800 text-zinc-200 border border-zinc-700 uppercase">
                            {project.project_type}
                        </span>
                        <span className="text-xs text-zinc-500 font-mono">Slug: {project.slug}</span>
                    </div>

                    <div className="flex items-center gap-2.5">
                        <label className="text-xs text-zinc-400 font-medium">Project Status:</label>
                        <CustomSelect
                            value={status}
                            onChange={(newStatus) => setStatus(newStatus)}
                            options={[
                                { value: 'not_started', label: 'Not Started', dot: 'bg-zinc-500' },
                                { value: 'in_progress', label: 'In Progress', dot: 'bg-amber-400' },
                                { value: 'blocked', label: 'Blocked', dot: 'bg-rose-400' },
                                { value: 'review', label: 'In Review', dot: 'bg-zinc-300' },
                                { value: 'completed', label: 'Completed / Shipped', dot: 'bg-emerald-400' },
                                { value: 'archived', label: 'Archived', dot: 'bg-zinc-600' }
                            ]}
                            size="md"
                        />
                    </div>
                </div>

                <h1 className="text-xl md:text-2xl font-bold text-white tracking-tight">{project.name}</h1>
                <p className="text-xs md:text-sm text-zinc-400 mt-2 leading-relaxed max-w-4xl">{project.problem_statement}</p>

                {/* Artifact Link Inputs */}
                <div className="grid grid-cols-1 md:grid-cols-3 gap-3 mt-5 pt-4 border-t border-zinc-800/80">
                    <div>
                        <label className="block text-[11px] font-mono text-zinc-500 mb-1">GitHub Repository URL</label>
                        <div className="flex items-center bg-zinc-900 border border-zinc-700/80 rounded-xl px-3 py-1.5 text-xs">
                            <Github size={13} className="text-zinc-500 mr-2 shrink-0" />
                            <input 
                                type="text"
                                value={repoUrl}
                                onChange={(e) => setRepoUrl(e.target.value)}
                                placeholder="https://github.com/..."
                                className="w-full bg-transparent text-zinc-100 placeholder-zinc-500 focus:outline-none"
                            />
                        </div>
                    </div>

                    <div>
                        <label className="block text-[11px] font-mono text-zinc-500 mb-1">Live Demo / Deployed API</label>
                        <div className="flex items-center bg-zinc-900 border border-zinc-700/80 rounded-xl px-3 py-1.5 text-xs">
                            <ExternalLink size={13} className="text-zinc-500 mr-2 shrink-0" />
                            <input 
                                type="text"
                                value={demoUrl}
                                onChange={(e) => setDemoUrl(e.target.value)}
                                placeholder="https://demo..."
                                className="w-full bg-transparent text-zinc-100 placeholder-zinc-500 focus:outline-none"
                            />
                        </div>
                    </div>

                    <div>
                        <label className="block text-[11px] font-mono text-zinc-500 mb-1">Architecture / ADR Docs</label>
                        <div className="flex items-center bg-zinc-900 border border-zinc-700/80 rounded-xl px-3 py-1.5 text-xs">
                            <FileCode size={13} className="text-zinc-500 mr-2 shrink-0" />
                            <input 
                                type="text"
                                value={archUrl}
                                onChange={(e) => setArchUrl(e.target.value)}
                                placeholder="https://docs..."
                                className="w-full bg-transparent text-zinc-100 placeholder-zinc-500 focus:outline-none"
                            />
                        </div>
                    </div>
                </div>
            </div>

            {/* Scope vs Non-Goals */}
            <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                
                {/* Scope */}
                <div className="bg-[#111114] border border-zinc-800/80 rounded-2xl p-5 space-y-4">
                    <div className="flex items-center gap-2 text-sm font-semibold text-white pb-2.5 border-b border-zinc-800/80">
                        <Target size={16} className="text-zinc-300" />
                        <span>Scope & Capabilities</span>
                    </div>
                    <div className="space-y-2">
                        {project.scope?.map((s, i) => (
                            <div key={i} className="p-2.5 bg-zinc-900/60 border border-zinc-800/60 rounded-xl text-xs text-zinc-200 flex items-start gap-2.5">
                                <span className="text-zinc-400 font-mono">0{i+1}</span>
                                <span>{s}</span>
                            </div>
                        ))}
                    </div>
                </div>

                {/* Non-Goals */}
                <div className="bg-[#111114] border border-zinc-800/80 rounded-2xl p-5 space-y-4">
                    <div className="flex items-center gap-2 text-sm font-semibold text-white pb-2.5 border-b border-zinc-800/80">
                        <ShieldAlert size={16} className="text-amber-400" />
                        <span>Explicit Non-Goals (Boundaries)</span>
                    </div>
                    <div className="space-y-2">
                        {project.non_goals?.map((ng, i) => (
                            <div key={i} className="p-2.5 bg-amber-500/[0.03] border border-amber-500/10 rounded-xl text-xs text-zinc-300 flex items-start gap-2.5">
                                <span className="text-amber-400 font-bold">✕</span>
                                <span>{ng}</span>
                            </div>
                        ))}
                    </div>
                </div>
            </div>

            {/* Metrics & Production Guardrails */}
            <div className="bg-[#111114] border border-zinc-800/80 rounded-2xl p-5 space-y-4">
                <div className="flex items-center gap-2 text-sm font-semibold text-white pb-2.5 border-b border-zinc-800/80">
                    <Activity size={16} className="text-zinc-300" />
                    <span>Evaluation Metrics & Production Guardrails</span>
                </div>
                <div className="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-4 gap-3">
                    {Object.entries(project.metrics || {}).map(([key, val]) => (
                        <div key={key} className="p-3 bg-zinc-900 border border-zinc-800 rounded-xl text-xs">
                            <div className="text-[10px] font-mono text-zinc-500 uppercase mb-1">{key.replace('_', ' ')}</div>
                            <div className="text-base font-mono font-bold text-white">{String(val)}</div>
                        </div>
                    ))}
                </div>
            </div>

            {/* Engineering Reflection */}
            <div className="bg-[#111114] border border-zinc-800/80 rounded-2xl p-5 space-y-3">
                <div className="flex items-center gap-2 text-sm font-semibold text-white">
                    <BookOpen size={16} className="text-zinc-300" />
                    <span>Engineering Reflection & Lessons Learned</span>
                </div>
                <textarea 
                    rows={4}
                    value={reflection}
                    onChange={(e) => setReflection(e.target.value)}
                    placeholder="Document architecture trade-offs, why certain libraries were chosen over others, and what you would build differently in the next iteration..."
                    className="w-full bg-zinc-900 border border-zinc-700/80 rounded-xl p-3.5 text-xs text-zinc-100 placeholder-zinc-500 focus:outline-none focus:border-zinc-400"
                />
                <div className="flex justify-end">
                    <button 
                        onClick={handleSave}
                        className="px-4 py-2 rounded-xl bg-white hover:bg-zinc-200 text-zinc-950 font-semibold text-xs flex items-center gap-1.5 shadow-sm transition-all"
                    >
                        <Save size={14} /> Save Reflection
                    </button>
                </div>
            </div>
        </div>
    );
}
