'use client';

import React, { useState, useEffect } from 'react';
import Link from 'next/link';
import { 
    CheckCircle2, 
    Circle, 
    AlertTriangle, 
    ArrowRight, 
    Clock, 
    FolderGit2, 
    Award, 
    BookOpen, 
    CalendarCheck, 
    TrendingUp,
    ShieldAlert,
    Plus,
    Filter,
    Check,
    ExternalLink,
    ChevronRight,
    Terminal,
    Layers,
    Activity,
    Target
} from 'lucide-react';
import { dashboardService } from '../../services/dashboardService';
import { CANONICAL_MONTHS, CANONICAL_PROJECTS, CANONICAL_SKILLS, INITIAL_TASKS } from '../../data/canonicalSeedData';

const DEFAULT_OVERVIEW = {
    roadmapProgress: 8,
    activeMonth: CANONICAL_MONTHS[0],
    nextTasks: INITIAL_TASKS.slice(0, 3),
    blockedTasks: [],
    activeProject: CANONICAL_PROJECTS[0],
    demonstratedCount: 0,
    learningCount: 2,
    totalSkills: CANONICAL_SKILLS.length,
    recentLogs: [
        {
            id: 'log-1',
            title: 'Resolved type checking error with Pydantic v2',
            entry_type: 'debugging',
            body: 'Encountered model_dump deprecation in v2. Migrated validation methods to field_validator.',
            takeaway: 'Read migration release notes before assuming backwards compatibility.',
            created_at: new Date().toISOString()
        }
    ],
    latestReview: {
        id: 'rev-1',
        week_start: '2025-01-12',
        shipped_outcomes: ['Modular CLI structure', 'Initial pytest fixtures'],
        useful_concept: 'Context managers in Python file operations',
        time_spent_minutes: 720
    },
    totalTasks: INITIAL_TASKS.length,
    completedTasks: 0
};

export default function EngineeringOverview() {
    const [overview, setOverview] = useState(DEFAULT_OVERVIEW);
    const [tasks, setTasks] = useState(INITIAL_TASKS);
    const [taskFilter, setTaskFilter] = useState('active'); // 'active' | 'all' | 'high' | 'blocked' | 'done'
    const [quickTaskTitle, setQuickTaskTitle] = useState('');
    const [isAddingInline, setIsAddingInline] = useState(false);

    const loadData = async () => {
        try {
            const data = await dashboardService.getOverview();
            if (data) setOverview(data);
            const allTasks = await dashboardService.getTasks();
            if (allTasks) setTasks(allTasks);
        } catch (e) {
            console.error('Failed to load overview data', e);
        }
    };

    useEffect(() => {
        loadData();

        const handleDataChange = () => loadData();
        window.addEventListener('dashboard_data_changed', handleDataChange);
        return () => window.removeEventListener('dashboard_data_changed', handleDataChange);
    }, []);

    const handleToggleTask = async (taskId, currentStatus) => {
        const nextStatus = currentStatus === 'done' ? 'todo' : 'done';
        await dashboardService.updateTask(taskId, { status: nextStatus });
        loadData();
    };

    const handleInlineCreateTask = async (e) => {
        e.preventDefault();
        if (!quickTaskTitle.trim()) return;

        await dashboardService.createTask({
            title: quickTaskTitle.trim(),
            priority: 'normal',
            status: 'todo',
            due_date: new Date(Date.now() + 7 * 86400000).toISOString().split('T')[0],
            estimate_minutes: 60
        });

        setQuickTaskTitle('');
        setIsAddingInline(false);
        loadData();
    };

    const { 
        roadmapProgress, 
        activeMonth, 
        blockedTasks, 
        activeProject, 
        demonstratedCount, 
        learningCount, 
        totalSkills, 
        recentLogs, 
        latestReview,
        completedTasks,
        totalTasks
    } = overview;

    const filteredTasks = tasks.filter(task => {
        if (taskFilter === 'active') return task.status !== 'done';
        if (taskFilter === 'high') return task.priority === 'high' || task.priority === 'critical';
        if (taskFilter === 'blocked') return task.status === 'blocked';
        if (taskFilter === 'done') return task.status === 'done';
        return true;
    });

    const activeCount = tasks.filter(t => t.status !== 'done').length;
    const highCount = tasks.filter(t => t.priority === 'high' || t.priority === 'critical').length;
    const blockedCount = tasks.filter(t => t.status === 'blocked').length;

    return (
        <div className="space-y-7 animate-in fade-in duration-200">
            
            {/* Stealth Executive Header Banner */}
            <div className="rounded-2xl p-6 bg-[#111114] border border-zinc-800 shadow-xl relative overflow-hidden">
                <div className="flex flex-col lg:flex-row lg:items-center justify-between gap-6 relative z-10">
                    <div className="space-y-2 max-w-2xl">
                        <div className="flex items-center gap-2.5">
                            <span className="px-2.5 py-0.5 rounded-md text-[11px] font-mono font-medium bg-zinc-800 text-zinc-300 border border-zinc-700/80 flex items-center gap-1.5">
                                <span className="w-1.5 h-1.5 rounded-full bg-emerald-400" />
                                Active Sprint: Month {activeMonth?.month_number || 1}
                            </span>
                            <span className="text-zinc-500 text-xs font-mono">• 12-Month Project-First Mastery</span>
                        </div>
                        <h1 className="text-2xl md:text-3xl font-bold text-white tracking-tight">
                            {activeMonth?.title || 'Production Python, CLI & Packaging'}
                        </h1>
                        <p className="text-xs md:text-sm text-zinc-400 leading-relaxed">
                            {activeMonth?.objective || 'Establish clean engineering foundations: modular architecture, strict typing, tests, and automated packaging.'}
                        </p>
                    </div>

                    <div className="flex flex-wrap items-center gap-3 shrink-0">
                        <Link
                            href={`/engineering/roadmap/${activeMonth?.month_number || 1}`}
                            className="px-4 py-2 bg-zinc-900 hover:bg-zinc-800 text-zinc-200 hover:text-white rounded-xl text-xs font-medium flex items-center gap-2 border border-zinc-700/80 shadow-xs transition-all"
                        >
                            <span>Sprint Roadmap</span>
                            <ArrowRight size={13} />
                        </Link>
                        <Link
                            href={`/engineering/projects/${activeProject?.slug || 'project-0-cli-baseline'}`}
                            className="px-4 py-2 bg-white hover:bg-zinc-200 text-zinc-950 font-semibold rounded-xl text-xs flex items-center gap-2 shadow-sm active:scale-[0.98] transition-all"
                        >
                            <Terminal size={14} />
                            <span>Active Project Space</span>
                        </Link>
                    </div>
                </div>
            </div>

            {/* KPI Metric Strip (4 Cards) */}
            <div className="grid grid-cols-2 lg:grid-cols-4 gap-4">
                {/* 1. Roadmap Velocity */}
                <div className="bg-[#111114] border border-zinc-800/80 rounded-2xl p-4 flex flex-col justify-between hover:border-zinc-700 transition-all duration-200">
                    <div className="flex items-center justify-between text-xs text-zinc-400 mb-2">
                        <span className="font-medium text-zinc-400">Roadmap Velocity</span>
                        <div className="w-6 h-6 rounded-lg bg-zinc-800 text-zinc-300 flex items-center justify-center">
                            <TrendingUp size={13} />
                        </div>
                    </div>
                    <div>
                        <div className="text-2xl font-bold text-white font-mono tracking-tight">{roadmapProgress}%</div>
                        <div className="text-[11px] text-zinc-500 mt-0.5">1 of 12 milestones delivered</div>
                    </div>
                    <div className="w-full h-1.5 bg-zinc-800 rounded-full mt-3 overflow-hidden">
                        <div 
                            className="h-full bg-white rounded-full" 
                            style={{ width: `${Math.max(roadmapProgress, 5)}%` }} 
                        />
                    </div>
                </div>

                {/* 2. Tasks Ratio */}
                <div className="bg-[#111114] border border-zinc-800/80 rounded-2xl p-4 flex flex-col justify-between hover:border-zinc-700 transition-all duration-200">
                    <div className="flex items-center justify-between text-xs text-zinc-400 mb-2">
                        <span className="font-medium text-zinc-400">Tasks Shipped</span>
                        <div className="w-6 h-6 rounded-lg bg-emerald-500/10 text-emerald-400 flex items-center justify-center">
                            <CheckCircle2 size={13} />
                        </div>
                    </div>
                    <div>
                        <div className="text-2xl font-bold text-white font-mono tracking-tight">{completedTasks} <span className="text-sm font-normal text-zinc-500">/ {totalTasks}</span></div>
                        <div className="text-[11px] text-zinc-500 mt-0.5">
                            {totalTasks - completedTasks} actionable items in queue
                        </div>
                    </div>
                    <div className="w-full h-1.5 bg-zinc-800 rounded-full mt-3 overflow-hidden">
                        <div 
                            className="h-full bg-emerald-400 rounded-full" 
                            style={{ width: `${totalTasks > 0 ? (completedTasks / totalTasks) * 100 : 0}%` }} 
                        />
                    </div>
                </div>

                {/* 3. Demonstrated Skills */}
                <div className="bg-[#111114] border border-zinc-800/80 rounded-2xl p-4 flex flex-col justify-between hover:border-zinc-700 transition-all duration-200">
                    <div className="flex items-center justify-between text-xs text-zinc-400 mb-2">
                        <span className="font-medium text-zinc-400">Skill Competence</span>
                        <div className="w-6 h-6 rounded-lg bg-amber-500/10 text-amber-400 flex items-center justify-center">
                            <Award size={13} />
                        </div>
                    </div>
                    <div>
                        <div className="text-2xl font-bold text-white font-mono tracking-tight">{demonstratedCount} <span className="text-sm font-normal text-zinc-500">/ {totalSkills}</span></div>
                        <div className="text-[11px] text-zinc-500 mt-0.5">{learningCount} active in validation</div>
                    </div>
                    <div className="w-full h-1.5 bg-zinc-800 rounded-full mt-3 overflow-hidden">
                        <div 
                            className="h-full bg-amber-400 rounded-full" 
                            style={{ width: `${totalSkills > 0 ? (demonstratedCount / totalSkills) * 100 : 0}%` }} 
                        />
                    </div>
                </div>

                {/* 4. Active Project */}
                <div className="bg-[#111114] border border-zinc-800/80 rounded-2xl p-4 flex flex-col justify-between hover:border-zinc-700 transition-all duration-200">
                    <div className="flex items-center justify-between text-xs text-zinc-400 mb-2">
                        <span className="font-medium text-zinc-400">Flagship Target</span>
                        <div className="w-6 h-6 rounded-lg bg-zinc-800 text-zinc-300 flex items-center justify-center">
                            <FolderGit2 size={13} />
                        </div>
                    </div>
                    <div>
                        <div className="text-sm font-semibold text-zinc-200 truncate">{activeProject?.name || 'Project 0: CLI Tooling'}</div>
                        <div className="text-[11px] text-zinc-400 font-mono mt-0.5 capitalize flex items-center gap-1">
                            <span className="w-1.5 h-1.5 rounded-full bg-emerald-400" />
                            {activeProject?.status?.replace('_', ' ') || 'In Progress'}
                        </div>
                    </div>
                    <div className="mt-3 flex items-center justify-between text-[11px] pt-1">
                        <span className="text-zinc-500 font-mono">P99 SLA &lt; 15ms</span>
                        <Link href={`/engineering/projects/${activeProject?.slug}`} className="text-zinc-300 hover:text-white font-medium flex items-center gap-1">
                            Spec <ArrowRight size={11} />
                        </Link>
                    </div>
                </div>
            </div>

            {/* Main Worksurface (65% / 35% Layout) */}
            <div className="grid grid-cols-1 lg:grid-cols-12 gap-7">
                
                {/* Left 8 Cols (65%): Task Execution Engine & Month Deliverables */}
                <div className="lg:col-span-8 space-y-6">
                    
                    {/* Linear-Style Task Execution Engine */}
                    <div className="bg-[#111114] border border-zinc-800/80 rounded-2xl overflow-hidden shadow-sm">
                        {/* Task Engine Header & Filter Tabs */}
                        <div className="p-4 sm:p-5 border-b border-zinc-800/80 flex flex-col sm:flex-row sm:items-center justify-between gap-3">
                            <div className="flex items-center gap-2.5">
                                <div className="w-7 h-7 rounded-lg bg-zinc-800 text-zinc-300 flex items-center justify-center">
                                    <Layers size={15} />
                                </div>
                                <div>
                                    <h2 className="text-sm font-semibold text-white">Task Execution Queue</h2>
                                    <p className="text-[11px] text-zinc-400">Granular engineering deliverables with testable outcomes</p>
                                </div>
                            </div>

                            {/* Filter Pills */}
                            <div className="flex items-center gap-1 bg-zinc-900 p-1 rounded-xl border border-zinc-800 text-xs">
                                <button
                                    onClick={() => setTaskFilter('active')}
                                    className={`px-2.5 py-1 rounded-lg text-[11px] font-medium transition-all ${
                                        taskFilter === 'active' 
                                            ? 'bg-zinc-800 text-white shadow-xs' 
                                            : 'text-zinc-400 hover:text-zinc-200'
                                    }`}
                                >
                                    Active ({activeCount})
                                </button>
                                <button
                                    onClick={() => setTaskFilter('high')}
                                    className={`px-2.5 py-1 rounded-lg text-[11px] font-medium transition-all ${
                                        taskFilter === 'high' 
                                            ? 'bg-amber-500/20 text-amber-300 border border-amber-500/30' 
                                            : 'text-zinc-400 hover:text-zinc-200'
                                    }`}
                                >
                                    High ({highCount})
                                </button>
                                {blockedCount > 0 && (
                                    <button
                                        onClick={() => setTaskFilter('blocked')}
                                        className={`px-2.5 py-1 rounded-lg text-[11px] font-medium transition-all ${
                                            taskFilter === 'blocked' 
                                                ? 'bg-rose-500/20 text-rose-300 border border-rose-500/30' 
                                                : 'text-rose-400 hover:text-rose-200'
                                        }`}
                                    >
                                        Blocked ({blockedCount})
                                    </button>
                                )}
                                <button
                                    onClick={() => setTaskFilter('all')}
                                    className={`px-2.5 py-1 rounded-lg text-[11px] font-medium transition-all ${
                                        taskFilter === 'all' 
                                            ? 'bg-zinc-800 text-white' 
                                            : 'text-zinc-400 hover:text-zinc-200'
                                    }`}
                                >
                                    All ({tasks.length})
                                </button>
                            </div>
                        </div>

                        {/* Instant Quick-Add Input Row */}
                        <div className="px-4 py-2.5 bg-zinc-950/60 border-b border-zinc-800/80">
                            {isAddingInline ? (
                                <form onSubmit={handleInlineCreateTask} className="flex items-center gap-2">
                                    <input 
                                        type="text"
                                        autoFocus
                                        value={quickTaskTitle}
                                        onChange={(e) => setQuickTaskTitle(e.target.value)}
                                        placeholder="Type task title and press Enter..."
                                        className="flex-1 bg-zinc-900 border border-zinc-700/80 rounded-lg px-3 py-1.5 text-xs text-zinc-100 placeholder-zinc-500 focus:outline-none focus:border-zinc-400 font-sans"
                                    />
                                    <button 
                                        type="submit"
                                        className="px-3 py-1.5 bg-white hover:bg-zinc-200 text-zinc-950 rounded-lg text-xs font-semibold transition-all"
                                    >
                                        Add
                                    </button>
                                    <button 
                                        type="button"
                                        onClick={() => { setIsAddingInline(false); setQuickTaskTitle(''); }}
                                        className="px-2.5 py-1.5 text-zinc-400 hover:text-zinc-200 text-xs"
                                    >
                                        Cancel
                                    </button>
                                </form>
                            ) : (
                                <button 
                                    onClick={() => setIsAddingInline(true)}
                                    className="w-full flex items-center gap-2 text-xs text-zinc-400 hover:text-zinc-200 transition-colors py-1 group"
                                >
                                    <Plus size={14} className="text-zinc-300 group-hover:scale-110 transition-transform" />
                                    <span>Quick add deliverable to queue...</span>
                                </button>
                            )}
                        </div>

                        {/* Task List Items */}
                        <div className="divide-y divide-zinc-800/60">
                            {filteredTasks.length === 0 ? (
                                <div className="p-10 text-center space-y-2">
                                    <div className="w-10 h-10 rounded-full bg-zinc-800/60 flex items-center justify-center text-zinc-400 mx-auto">
                                        <CheckCircle2 size={20} className="text-emerald-400" />
                                    </div>
                                    <div className="text-xs font-medium text-zinc-300">No tasks in this view</div>
                                    <p className="text-[11px] text-zinc-500 max-w-sm mx-auto">
                                        All tasks matching this filter are resolved. Click above to add a new deliverable.
                                    </p>
                                </div>
                            ) : (
                                filteredTasks.map(task => (
                                    <div 
                                        key={task.id}
                                        className="p-3.5 sm:px-5 hover:bg-zinc-800/40 transition-colors flex items-start gap-3.5 group"
                                    >
                                        {/* Toggle Checkbox */}
                                        <button 
                                            onClick={() => handleToggleTask(task.id, task.status)}
                                            className="mt-0.5 text-zinc-500 hover:text-white transition-colors shrink-0"
                                            title={task.status === 'done' ? 'Mark Incomplete' : 'Mark Complete'}
                                        >
                                            {task.status === 'done' ? (
                                                <div className="w-4 h-4 rounded-full bg-emerald-500/20 text-emerald-400 flex items-center justify-center border border-emerald-500/40">
                                                    <Check size={11} />
                                                </div>
                                            ) : (
                                                <div className="w-4 h-4 rounded-full border border-zinc-600 hover:border-zinc-300 transition-colors" />
                                            )}
                                        </button>

                                        {/* Task Details */}
                                        <div className="flex-1 min-w-0 space-y-1">
                                            <div className="flex items-center justify-between gap-3">
                                                <span className={`text-xs font-medium tracking-tight ${
                                                    task.status === 'done' ? 'line-through text-zinc-500' : 'text-zinc-200 group-hover:text-white'
                                                }`}>
                                                    {task.title}
                                                </span>

                                                {/* Priority Badge */}
                                                <span className={`px-2 py-0.5 rounded text-[10px] font-mono shrink-0 capitalize ${
                                                    task.priority === 'critical' ? 'bg-rose-500/15 text-rose-400 border border-rose-500/30' :
                                                    task.priority === 'high' ? 'bg-amber-500/15 text-amber-400 border border-amber-500/30' :
                                                    task.priority === 'low' ? 'bg-zinc-800 text-zinc-400 border border-zinc-700/50' :
                                                    'bg-zinc-800/80 text-zinc-400 border border-zinc-700/60'
                                                }`}>
                                                    {task.priority}
                                                </span>
                                            </div>

                                            {task.description && (
                                                <p className="text-[11px] text-zinc-400 line-clamp-1">
                                                    {task.description}
                                                </p>
                                            )}

                                            {/* Metadata Chips */}
                                            <div className="flex flex-wrap items-center gap-2 pt-1 text-[10px] font-mono text-zinc-500">
                                                {task.due_date && (
                                                    <span className="flex items-center gap-1 text-zinc-400">
                                                        <Clock size={11} className="text-zinc-500" />
                                                        Due {task.due_date}
                                                    </span>
                                                )}
                                                {task.estimate_minutes && (
                                                    <span className="bg-zinc-800 px-1.5 py-0.5 rounded text-zinc-400 border border-zinc-700/60">
                                                        ~{task.estimate_minutes}m
                                                    </span>
                                                )}
                                                {task.tags?.map(t => (
                                                    <span key={t} className="text-zinc-300 bg-zinc-800 px-1.5 py-0.5 rounded border border-zinc-700/60">
                                                        #{t}
                                                    </span>
                                                ))}
                                            </div>
                                        </div>
                                    </div>
                                ))
                            )}
                        </div>

                        {/* Task Footer Strip */}
                        <div className="p-3 bg-zinc-950/60 border-t border-zinc-800/80 flex items-center justify-between text-xs text-zinc-400 px-5">
                            <span>Showing {filteredTasks.length} tasks</span>
                            <Link 
                                href="/engineering/tasks" 
                                className="text-zinc-300 hover:text-white font-medium flex items-center gap-1 transition-colors"
                            >
                                Full Board <ArrowRight size={12} />
                            </Link>
                        </div>
                    </div>

                    {/* Month Deliverables Checklist Card */}
                    <div className="bg-[#111114] border border-zinc-800/80 rounded-2xl p-5 shadow-sm space-y-4">
                        <div className="flex items-center justify-between pb-3 border-b border-zinc-800/80">
                            <div className="flex items-center gap-2">
                                <Target size={16} className="text-zinc-300" />
                                <h2 className="text-sm font-semibold text-white">Month 1 Core Deliverables</h2>
                            </div>
                            <span className="text-[11px] font-mono text-zinc-500">Exit Gate Criteria</span>
                        </div>

                        <div className="space-y-2.5">
                            {[
                                { title: 'Modular CLI package with clean argument parsing and Pydantic validation', done: true },
                                { title: 'Pytest test suite covering edge cases, corrupted data, and type checks', done: true },
                                { title: 'Automated CI/CD GitHub Actions workflow running tests and linter', done: false },
                                { title: 'Published package to TestPyPI / Docker container with reproducible run', done: false }
                            ].map((item, idx) => (
                                <div key={idx} className="flex items-start gap-3 p-2.5 rounded-xl bg-zinc-900/60 border border-zinc-800/60">
                                    <div className="mt-0.5 shrink-0">
                                        {item.done ? (
                                            <div className="w-4 h-4 rounded-full bg-emerald-500/20 text-emerald-400 flex items-center justify-center">
                                                <Check size={11} />
                                            </div>
                                        ) : (
                                            <div className="w-4 h-4 rounded-full border border-zinc-600" />
                                        )}
                                    </div>
                                    <div className="flex-1 text-xs">
                                        <span className={item.done ? 'text-zinc-500 line-through' : 'text-zinc-200'}>
                                            {item.title}
                                        </span>
                                    </div>
                                </div>
                            ))}
                        </div>
                    </div>
                </div>

                {/* Right 4 Cols (35%): Context & Intelligence Rail */}
                <div className="lg:col-span-4 space-y-6">
                    
                    {/* Blocker Radar Alert (if blockers exist) */}
                    {blockedTasks.length > 0 && (
                        <div className="bg-rose-500/10 border border-rose-500/30 rounded-2xl p-4.5 space-y-3">
                            <div className="flex items-center gap-2 text-rose-400 font-semibold text-xs uppercase tracking-wider">
                                <ShieldAlert size={16} />
                                <span>Active Blockers ({blockedTasks.length})</span>
                            </div>
                            <div className="space-y-2">
                                {blockedTasks.map(b => (
                                    <div key={b.id} className="p-3 bg-rose-500/15 border border-rose-500/20 rounded-xl text-xs space-y-1">
                                        <div className="font-semibold text-rose-200">{b.title}</div>
                                        <p className="text-[11px] text-rose-300/80 leading-relaxed">
                                            {b.blocker_note || 'Awaiting targeted theory or experiment unblock.'}
                                        </p>
                                    </div>
                                ))}
                            </div>
                        </div>
                    )}

                    {/* Active Project Spotlight Card */}
                    <div className="bg-[#111114] border border-zinc-800/80 rounded-2xl p-5 shadow-sm space-y-4">
                        <div className="flex items-center justify-between pb-3 border-b border-zinc-800/80">
                            <div className="flex items-center gap-2">
                                <FolderGit2 size={16} className="text-zinc-300" />
                                <h3 className="text-xs font-semibold text-white uppercase tracking-wider font-mono">
                                    Flagship Spotlight
                                </h3>
                            </div>
                            <span className="px-2 py-0.5 rounded text-[10px] font-mono bg-zinc-800 text-zinc-300 border border-zinc-700">
                                In Progress
                            </span>
                        </div>

                        <div className="space-y-2">
                            <h4 className="text-sm font-bold text-white">
                                {activeProject?.name || 'Project 0: Production Python CLI'}
                            </h4>
                            <p className="text-xs text-zinc-400 leading-relaxed line-clamp-3">
                                {activeProject?.problem_statement || 'Standardizes software engineering discipline: modular design, strict typing, automated tests, and reproducible packaging.'}
                            </p>
                        </div>

                        {/* Metric SLA chips */}
                        <div className="grid grid-cols-2 gap-2 pt-1 font-mono text-[11px]">
                            <div className="p-2.5 rounded-xl bg-zinc-900 border border-zinc-800">
                                <span className="text-zinc-500 text-[10px] block">Test Coverage</span>
                                <span className="text-emerald-400 font-semibold">&gt; 92% SLA</span>
                            </div>
                            <div className="p-2.5 rounded-xl bg-zinc-900 border border-zinc-800">
                                <span className="text-zinc-500 text-[10px] block">Latency SLA</span>
                                <span className="text-zinc-200 font-semibold">&lt; 15ms P99</span>
                            </div>
                        </div>

                        {/* Action buttons */}
                        <div className="pt-2 flex items-center gap-2">
                            <Link 
                                href={`/engineering/projects/${activeProject?.slug || 'project-0-cli-baseline'}`}
                                className="flex-1 py-2 px-3 text-center rounded-xl bg-zinc-800 hover:bg-zinc-700 text-xs font-medium text-zinc-200 transition-colors"
                            >
                                Project Spec
                            </Link>
                            <Link 
                                href="https://github.com" 
                                target="_blank" 
                                rel="noreferrer"
                                className="p-2 rounded-xl bg-zinc-800 hover:bg-zinc-700 text-zinc-300 transition-colors"
                                title="Repository Link"
                            >
                                <ExternalLink size={14} />
                            </Link>
                        </div>
                    </div>

                    {/* Recent Learning & Debugging Log */}
                    <div className="bg-[#111114] border border-zinc-800/80 rounded-2xl p-5 shadow-sm space-y-4">
                        <div className="flex items-center justify-between pb-3 border-b border-zinc-800/80">
                            <div className="flex items-center gap-2">
                                <BookOpen size={16} className="text-amber-400" />
                                <h3 className="text-xs font-semibold text-white uppercase tracking-wider font-mono">
                                    Engineering Log
                                </h3>
                            </div>
                            <Link 
                                href="/engineering/learning-log" 
                                className="text-[11px] text-zinc-400 hover:text-white font-mono flex items-center gap-1"
                            >
                                View All <ArrowRight size={11} />
                            </Link>
                        </div>

                        <div className="space-y-3">
                            {recentLogs.slice(0, 2).map(log => (
                                <div key={log.id} className="p-3 rounded-xl bg-zinc-900/60 border border-zinc-800/80 space-y-1.5 text-xs">
                                    <div className="flex items-center justify-between gap-2">
                                        <span className="font-semibold text-zinc-200 truncate">{log.title}</span>
                                        <span className="px-1.5 py-0.5 rounded text-[9px] font-mono uppercase bg-zinc-800 text-zinc-400">
                                            {log.entry_type}
                                        </span>
                                    </div>
                                    <p className="text-[11px] text-zinc-400 line-clamp-2 leading-relaxed">
                                        {log.takeaway || log.body}
                                    </p>
                                </div>
                            ))}
                        </div>
                    </div>

                    {/* Latest Weekly Retrospective Card */}
                    <div className="bg-[#111114] border border-zinc-800/80 rounded-2xl p-5 shadow-sm space-y-3">
                        <div className="flex items-center justify-between pb-3 border-b border-zinc-800/80">
                            <div className="flex items-center gap-2">
                                <CalendarCheck size={16} className="text-emerald-400" />
                                <h3 className="text-xs font-semibold text-white uppercase tracking-wider font-mono">
                                    Sprint Retrospective
                                </h3>
                            </div>
                            <Link 
                                href="/engineering/reviews" 
                                className="text-[11px] text-zinc-300 hover:text-white font-medium"
                            >
                                Log Retro
                            </Link>
                        </div>

                        {latestReview ? (
                            <div className="space-y-2 text-xs">
                                <div className="text-[11px] text-zinc-500 font-mono">
                                    Week of {latestReview.week_start} • {latestReview.time_spent_minutes ? `${Math.round(latestReview.time_spent_minutes / 60)}h logged` : '12h logged'}
                                </div>
                                <div>
                                    <span className="text-[10px] font-mono uppercase text-zinc-400 tracking-wider block mb-1">
                                        Shipped Outcomes:
                                    </span>
                                    <ul className="space-y-1 text-zinc-300 text-[11px]">
                                        {latestReview.shipped_outcomes?.slice(0, 2).map((s, idx) => (
                                            <li key={idx} className="flex items-center gap-2 truncate">
                                                <span className="w-1.5 h-1.5 rounded-full bg-emerald-400 shrink-0" />
                                                <span>{s}</span>
                                            </li>
                                        ))}
                                    </ul>
                                </div>
                            </div>
                        ) : (
                            <div className="text-xs text-zinc-500 py-2">
                                Log your weekly retrospective on Sunday to reflect on shipped artifacts.
                            </div>
                        )}
                    </div>

                </div>

            </div>
        </div>
    );
}
