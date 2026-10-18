'use client';

import React, { useState, useEffect, useRef } from 'react';
import Link from 'next/link';
import { usePathname, useRouter } from 'next/navigation';
import { 
    LayoutDashboard, 
    Map, 
    CheckSquare, 
    FolderGit2, 
    Award, 
    BookOpen, 
    CalendarCheck, 
    Briefcase, 
    Library, 
    Settings, 
    Plus, 
    Search, 
    ExternalLink, 
    X,
    Database,
    ChevronRight,
    Menu,
    Command,
    Sparkles,
    ShieldAlert,
    Cpu,
    ArrowUpRight,
    Check
} from 'lucide-react';
import { dashboardService } from '../../services/dashboardService';
import { isSupabaseConfigured } from '../../lib/supabase';
import CustomSelect from './components/CustomSelect';

const navGroups = [
    {
        title: 'Core Workspace',
        items: [
            { label: 'Overview', path: '/engineering', icon: LayoutDashboard },
            { label: '12-Month Roadmap', path: '/engineering/roadmap', icon: Map },
        ]
    },
    {
        title: 'Execution & Code',
        items: [
            { label: 'Task Board', path: '/engineering/tasks', icon: CheckSquare, badgeKey: 'tasksCount' },
            { label: 'Portfolio Projects', path: '/engineering/projects', icon: FolderGit2 },
            { label: 'Skill Taxonomy', path: '/engineering/skills', icon: Award, badgeKey: 'skillsRatio' },
        ]
    },
    {
        title: 'Knowledge & Retro',
        items: [
            { label: 'Learning Journal', path: '/engineering/learning-log', icon: BookOpen },
            { label: 'Weekly Reviews', path: '/engineering/reviews', icon: CalendarCheck },
        ]
    },
    {
        title: 'Growth & System',
        items: [
            { label: 'Career Pipeline', path: '/engineering/career', icon: Briefcase },
            { label: 'Technical Library', path: '/engineering/resources', icon: Library },
            { label: 'Settings & Cloud', path: '/engineering/settings', icon: Settings },
        ]
    }
];

export default function EngineeringLayout({ children }) {
    const pathname = usePathname();
    const router = useRouter();
    const [mobileOpen, setMobileOpen] = useState(false);
    const [quickAddOpen, setQuickAddOpen] = useState(false);
    const [quickAddType, setQuickAddType] = useState('task'); // 'task' | 'log' | 'blocker'
    const [commandPaletteOpen, setCommandPaletteOpen] = useState(false);
    const [searchQuery, setSearchQuery] = useState('');
    const [stats, setStats] = useState({ 
        progress: 8, 
        activeMonth: 1, 
        tasksCount: 3, 
        skillsRatio: '0/20' 
    });
    const [isCloudSynced, setIsCloudSynced] = useState(false);

    // Quick Add form states
    const [taskTitle, setTaskTitle] = useState('');
    const [taskPriority, setTaskPriority] = useState('normal');
    const [taskEstimate, setTaskEstimate] = useState(60);
    const [taskDueDate, setTaskDueDate] = useState('');
    
    const [logTitle, setLogTitle] = useState('');
    const [logType, setLogType] = useState('learning');
    const [logTakeaway, setLogTakeaway] = useState('');
    const [logBody, setLogBody] = useState('');

    const searchInputRef = useRef(null);

    const refreshStats = async () => {
        try {
            const data = await dashboardService.getOverview();
            const allTasks = await dashboardService.getTasks();
            const allSkills = await dashboardService.getSkills();
            const demonstrated = allSkills.filter(s => s.status === 'demonstrated').length;
            const pendingTasks = allTasks.filter(t => t.status !== 'done').length;

            setStats({
                progress: data?.roadmapProgress || 8,
                activeMonth: data?.activeMonth?.month_number || 1,
                tasksCount: pendingTasks,
                skillsRatio: `${demonstrated}/${allSkills.length || 20}`
            });
        } catch (e) {
            console.error('Error fetching layout stats', e);
        }
    };

    useEffect(() => {
        setIsCloudSynced(isSupabaseConfigured());
        refreshStats();
    }, [pathname]);

    // Keyboard shortcut handler for Command Palette (Cmd+K / Ctrl+K)
    useEffect(() => {
        const handleKeyDown = (e) => {
            if ((e.metaKey || e.ctrlKey) && e.key === 'k') {
                e.preventDefault();
                setCommandPaletteOpen(prev => !prev);
            }
            if (e.key === 'Escape') {
                setCommandPaletteOpen(false);
                setQuickAddOpen(false);
            }
        };

        window.addEventListener('keydown', handleKeyDown);
        return () => window.removeEventListener('keydown', handleKeyDown);
    }, []);

    useEffect(() => {
        if (commandPaletteOpen && searchInputRef.current) {
            setTimeout(() => searchInputRef.current?.focus(), 50);
        }
    }, [commandPaletteOpen]);

    const handleCreateTask = async (e) => {
        e.preventDefault();
        if (!taskTitle.trim()) return;
        await dashboardService.createTask({
            title: taskTitle,
            priority: taskPriority,
            status: 'todo',
            estimate_minutes: Number(taskEstimate) || 60,
            due_date: taskDueDate || new Date(Date.now() + 7 * 86400000).toISOString().split('T')[0]
        });
        setTaskTitle('');
        setQuickAddOpen(false);
        refreshStats();
        window.dispatchEvent(new CustomEvent('dashboard_data_changed'));
    };

    const handleCreateLog = async (e) => {
        e.preventDefault();
        if (!logTitle.trim()) return;
        await dashboardService.createLearningLog({
            title: logTitle,
            entry_type: quickAddType === 'blocker' ? 'blocker' : logType,
            body: logBody,
            takeaway: logTakeaway
        });
        setLogTitle('');
        setLogBody('');
        setLogTakeaway('');
        setQuickAddOpen(false);
        refreshStats();
        window.dispatchEvent(new CustomEvent('dashboard_data_changed'));
    };

    // Command palette quick actions
    const commandItems = [
        { label: 'Overview Cockpit', path: '/engineering', category: 'Pages' },
        { label: '12-Month Roadmap', path: '/engineering/roadmap', category: 'Pages' },
        { label: 'Active Tasks Board', path: '/engineering/tasks', category: 'Pages' },
        { label: 'Portfolio Projects', path: '/engineering/projects', category: 'Pages' },
        { label: 'Skill Taxonomy Tracker', path: '/engineering/skills', category: 'Pages' },
        { label: 'Learning & Blocker Journal', path: '/engineering/learning-log', category: 'Pages' },
        { label: 'Weekly Retrospectives', path: '/engineering/reviews', category: 'Pages' },
        { label: 'Career Opportunities', path: '/engineering/career', category: 'Pages' },
        { label: 'Technical Library', path: '/engineering/resources', category: 'Pages' },
        { label: 'System Settings & Export', path: '/engineering/settings', category: 'Pages' },
        { label: 'Quick Capture Task', action: () => { setQuickAddType('task'); setQuickAddOpen(true); }, category: 'Actions' },
        { label: 'Log Technical Blocker', action: () => { setQuickAddType('blocker'); setQuickAddOpen(true); }, category: 'Actions' },
        { label: 'Record Learning Note', action: () => { setQuickAddType('log'); setQuickAddOpen(true); }, category: 'Actions' },
    ];

    const filteredCommands = commandItems.filter(cmd => 
        cmd.label.toLowerCase().includes(searchQuery.toLowerCase()) ||
        cmd.category.toLowerCase().includes(searchQuery.toLowerCase())
    );

    const getRouteTitle = () => {
        const segments = pathname.split('/').filter(Boolean);
        if (segments.length <= 1) return 'Overview';
        const page = segments[1];
        switch (page) {
            case 'roadmap': return '12-Month Roadmap';
            case 'tasks': return 'Task Board';
            case 'projects': return 'Portfolio Projects';
            case 'skills': return 'Skill Taxonomy';
            case 'learning-log': return 'Learning Journal';
            case 'reviews': return 'Weekly Reviews';
            case 'career': return 'Career Pipeline';
            case 'resources': return 'Technical Library';
            case 'settings': return 'Settings & Cloud';
            default: return page.charAt(0).toUpperCase() + page.slice(1);
        }
    };

    return (
        <div data-lenis-prevent="true" className="min-h-screen bg-[#09090b] text-zinc-100 flex flex-col md:flex-row antialiased selection:bg-white selection:text-black font-sans">
            
            {/* Mobile Top Header */}
            <div className="md:hidden flex items-center justify-between px-4 py-3 bg-[#0d0d10] border-b border-zinc-800/80 sticky top-0 z-50">
                <div className="flex items-center gap-3">
                    <button 
                        onClick={() => setMobileOpen(!mobileOpen)} 
                        className="p-2 rounded-lg bg-zinc-900 text-zinc-300 hover:text-white border border-zinc-800 transition-colors"
                        aria-label="Toggle menu"
                    >
                        <Menu size={18} />
                    </button>
                    <div className="flex items-center gap-2">
                        <div className="w-6 h-6 rounded-md bg-white text-zinc-950 flex items-center justify-center text-[10px] font-black">
                            MX
                        </div>
                        <span className="font-semibold text-white text-sm tracking-tight">AI/ML Workspace</span>
                    </div>
                </div>
                <div className="flex items-center gap-2">
                    <button 
                        onClick={() => setCommandPaletteOpen(true)}
                        className="p-2 rounded-lg bg-zinc-900 border border-zinc-800 text-zinc-400 hover:text-white"
                        aria-label="Search"
                    >
                        <Search size={16} />
                    </button>
                    <button 
                        onClick={() => { setQuickAddType('task'); setQuickAddOpen(true); }}
                        className="px-2.5 py-1.5 rounded-lg bg-white text-zinc-950 hover:bg-zinc-200 text-xs font-semibold flex items-center gap-1 transition-all"
                    >
                        <Plus size={14} /> Add
                    </button>
                </div>
            </div>

            {/* Sidebar Navigation */}
            <aside className={`
                fixed inset-y-0 left-0 z-40 w-64 bg-[#0c0c0e] border-r border-zinc-800/80 flex flex-col justify-between transition-transform duration-200
                md:translate-x-0 md:static md:w-64 shrink-0
                ${mobileOpen ? 'translate-x-0' : '-translate-x-full md:translate-x-0'}
            `}>
                <div className="flex flex-col h-full overflow-hidden">
                    {/* Workspace Header Lockup */}
                    <div className="p-4 border-b border-zinc-800/80 flex items-center justify-between">
                        <Link href="/engineering" className="flex items-center gap-2.5 group">
                            <div className="w-8 h-8 rounded-lg bg-zinc-100 text-zinc-950 flex items-center justify-center font-bold text-xs shadow-sm transition-transform group-hover:scale-105">
                                <Cpu size={16} />
                            </div>
                            <div className="min-w-0">
                                <div className="flex items-center gap-1.5">
                                    <h1 className="text-sm font-semibold text-zinc-100 tracking-tight leading-none group-hover:text-white transition-colors">
                                        Meetronix Engine
                                    </h1>
                                    <span className="px-1.5 py-0.5 rounded text-[9px] font-mono bg-zinc-800 text-zinc-300 border border-zinc-700/60">
                                        v2.4
                                    </span>
                                </div>
                                <span className="text-[11px] text-zinc-400 block mt-0.5 font-medium truncate">
                                    AI/ML Engineering OS
                                </span>
                            </div>
                        </Link>
                        <button 
                            onClick={() => setMobileOpen(false)}
                            className="md:hidden text-zinc-400 hover:text-white p-1 rounded"
                        >
                            <X size={18} />
                        </button>
                    </div>

                    {/* Quick Command Bar Trigger */}
                    <div className="px-3 pt-3 pb-1">
                        <button 
                            onClick={() => setCommandPaletteOpen(true)}
                            className="w-full flex items-center justify-between px-3 py-2 rounded-lg bg-zinc-900 hover:bg-zinc-800/80 border border-zinc-800 text-xs text-zinc-400 hover:text-zinc-200 transition-all group"
                        >
                            <div className="flex items-center gap-2">
                                <Search size={14} className="text-zinc-500 group-hover:text-zinc-300" />
                                <span>Search workspace...</span>
                            </div>
                            <kbd className="px-1.5 py-0.5 rounded text-[10px] font-mono bg-zinc-800 text-zinc-300 border border-zinc-700/60 shadow-xs">
                                ⌘K
                            </kbd>
                        </button>
                    </div>

                    {/* Navigation Items grouped by section */}
                    <nav className="flex-1 px-3 py-2 space-y-5 overflow-y-auto custom-scrollbar">
                        {navGroups.map((group) => (
                            <div key={group.title} className="space-y-1">
                                <div className="px-2.5 py-1 text-[10px] font-mono font-semibold text-zinc-500 uppercase tracking-wider">
                                    {group.title}
                                </div>
                                {group.items.map((item) => {
                                    const Icon = item.icon;
                                    const isActive = pathname === item.path || (item.path !== '/engineering' && pathname.startsWith(item.path));
                                    const badgeValue = item.badgeKey ? stats[item.badgeKey] : null;

                                    return (
                                        <Link
                                            key={item.path}
                                            href={item.path}
                                            onClick={() => setMobileOpen(false)}
                                            className={`
                                                group flex items-center justify-between px-2.5 py-2 rounded-lg text-xs font-medium transition-all duration-150
                                                ${isActive 
                                                    ? 'bg-zinc-800/90 text-white border border-zinc-700/80 shadow-xs' 
                                                    : 'text-zinc-400 hover:bg-zinc-900 hover:text-zinc-100'}
                                            `}
                                        >
                                            <div className="flex items-center gap-2.5 min-w-0">
                                                <Icon size={16} className={`shrink-0 transition-colors ${isActive ? 'text-white' : 'text-zinc-400 group-hover:text-zinc-200'}`} />
                                                <span className="truncate">{item.label}</span>
                                            </div>
                                            {badgeValue !== undefined && badgeValue !== null && (
                                                <span className={`px-1.5 py-0.2 rounded text-[10px] font-mono font-medium ${
                                                    isActive ? 'bg-zinc-700 text-white' : 'bg-zinc-900 text-zinc-400 border border-zinc-800'
                                                }`}>
                                                    {badgeValue}
                                                </span>
                                            )}
                                        </Link>
                                    );
                                })}
                            </div>
                        ))}
                    </nav>

                    {/* Roadmap Milestone Progress Strip */}
                    <div className="p-3 mx-3 mb-2 rounded-xl bg-zinc-900/60 border border-zinc-800/80">
                        <div className="flex items-center justify-between text-xs mb-1.5">
                            <span className="text-zinc-400 text-[11px] font-medium">Roadmap Progress</span>
                            <span className="font-mono font-semibold text-white text-xs">{stats.progress}%</span>
                        </div>
                        <div className="w-full h-1.5 bg-zinc-800 rounded-full overflow-hidden">
                            <div 
                                className="h-full bg-white transition-all duration-500 rounded-full"
                                style={{ width: `${Math.max(stats.progress, 5)}%` }}
                            />
                        </div>
                        <div className="mt-2 flex items-center justify-between text-[10px] text-zinc-400 font-mono">
                            <span>Month {stats.activeMonth} of 12</span>
                            <span className="text-emerald-400 flex items-center gap-1">
                                <span className="w-1.5 h-1.5 rounded-full bg-emerald-400 animate-pulse" />
                                On Track
                            </span>
                        </div>
                    </div>

                    {/* Bottom User / Cloud Sync Status */}
                    <div className="p-3 border-t border-zinc-800/80 bg-zinc-950/60 space-y-2">
                        <div className="flex items-center justify-between px-1 text-[11px]">
                            <div className="flex items-center gap-1.5 text-zinc-400">
                                <span className={`w-2 h-2 rounded-full ${isCloudSynced ? 'bg-emerald-400' : 'bg-zinc-500'}`} />
                                <span className="font-mono text-[10px]">{isCloudSynced ? 'Supabase Live' : 'Offline Cache'}</span>
                            </div>
                            <Link 
                                href="/"
                                className="text-zinc-400 hover:text-white flex items-center gap-1 text-[11px] transition-colors"
                                title="Back to Agency Site"
                            >
                                Meetronix <ArrowUpRight size={12} />
                            </Link>
                        </div>
                    </div>
                </div>
            </aside>

            {/* Main Application Container */}
            <div className="flex-1 flex flex-col min-w-0 h-screen overflow-y-auto">
                {/* Desktop Top Header Bar */}
                <header className="hidden md:flex items-center justify-between px-8 py-3.5 border-b border-zinc-800/80 bg-[#0c0c0e]/95 backdrop-blur-xl sticky top-0 z-30">
                    {/* Breadcrumbs */}
                    <div className="flex items-center gap-2.5 text-xs">
                        <span className="text-zinc-500 font-medium">Engineering</span>
                        <ChevronRight size={14} className="text-zinc-700" />
                        <span className="text-zinc-100 font-semibold flex items-center gap-2">
                            {getRouteTitle()}
                        </span>
                        <span className="ml-3 px-2 py-0.5 rounded-md text-[10px] font-mono bg-zinc-900 text-zinc-300 border border-zinc-800">
                            Month {stats.activeMonth} • Production Python & CLI
                        </span>
                    </div>

                    {/* Top Bar Quick Controls */}
                    <div className="flex items-center gap-3">
                        {/* Search Pill */}
                        <button 
                            onClick={() => setCommandPaletteOpen(true)}
                            className="flex items-center gap-3 px-3 py-1.5 rounded-lg bg-zinc-900 hover:bg-zinc-800 border border-zinc-800 text-xs text-zinc-400 hover:text-zinc-200 transition-all"
                        >
                            <Search size={14} className="text-zinc-500" />
                            <span className="pr-4">Search engineering workspace...</span>
                            <kbd className="px-1.5 py-0.5 rounded text-[10px] font-mono bg-zinc-800 text-zinc-300 border border-zinc-700/60">
                                ⌘K
                            </kbd>
                        </button>

                        {/* Quick Capture Button */}
                        <button 
                            onClick={() => { setQuickAddType('task'); setQuickAddOpen(true); }}
                            className="bg-white hover:bg-zinc-200 text-zinc-950 font-semibold text-xs px-3.5 py-1.5 rounded-lg flex items-center gap-1.5 shadow-sm active:scale-[0.98] transition-all"
                        >
                            <Plus size={14} /> New Capture
                        </button>
                    </div>
                </header>

                {/* Page Content Viewport */}
                <main className="flex-1 p-5 md:p-8 max-w-[1520px] w-full mx-auto">
                    {children}
                </main>
            </div>

            {/* Global Command Palette Modal (⌘K) */}
            {commandPaletteOpen && (
                <div className="fixed inset-0 z-50 bg-black/80 backdrop-blur-md flex items-start justify-center pt-[12vh] p-4 animate-in fade-in duration-150">
                    <div className="bg-[#121215] border border-zinc-800 rounded-2xl max-w-xl w-full shadow-2xl overflow-hidden divide-y divide-zinc-800/80">
                        {/* Search input header */}
                        <div className="flex items-center px-4 py-3 gap-3">
                            <Search size={18} className="text-zinc-400 shrink-0" />
                            <input 
                                ref={searchInputRef}
                                type="text"
                                value={searchQuery}
                                onChange={(e) => setSearchQuery(e.target.value)}
                                placeholder="Search pages, commands, or quick capture..."
                                className="w-full bg-transparent text-sm text-zinc-100 placeholder-zinc-500 focus:outline-none font-sans"
                            />
                            <kbd className="px-1.5 py-0.5 rounded text-[10px] font-mono bg-zinc-800 text-zinc-300 border border-zinc-700/60">
                                ESC
                            </kbd>
                        </div>

                        {/* Command list */}
                        <div className="max-h-80 overflow-y-auto p-2 space-y-1">
                            {filteredCommands.length === 0 ? (
                                <div className="p-8 text-center text-xs text-zinc-500">
                                    No matching pages or commands found for &ldquo;{searchQuery}&rdquo;.
                                </div>
                            ) : (
                                filteredCommands.map((cmd, idx) => (
                                    <button
                                        key={idx}
                                        onClick={() => {
                                            setCommandPaletteOpen(false);
                                            setSearchQuery('');
                                            if (cmd.action) {
                                                cmd.action();
                                            } else if (cmd.path) {
                                                router.push(cmd.path);
                                            }
                                        }}
                                        className="w-full flex items-center justify-between px-3 py-2.5 rounded-xl text-xs text-left text-zinc-200 hover:bg-zinc-800/80 hover:text-white transition-all group"
                                    >
                                        <div className="flex items-center gap-3">
                                            <div className="w-6 h-6 rounded-md bg-zinc-800 flex items-center justify-center text-zinc-400 group-hover:text-white group-hover:bg-zinc-700 transition-colors">
                                                <Command size={13} />
                                            </div>
                                            <span className="font-medium">{cmd.label}</span>
                                        </div>
                                        <span className="text-[10px] font-mono text-zinc-500 uppercase tracking-wider">
                                            {cmd.category}
                                        </span>
                                    </button>
                                ))
                            )}
                        </div>

                        {/* Footer tips */}
                        <div className="px-4 py-2.5 bg-zinc-950 flex items-center justify-between text-[11px] text-zinc-500 font-mono">
                            <span>Navigation: ↑ ↓ • Select: ↵</span>
                            <span>Stealth Minimalist v2.4</span>
                        </div>
                    </div>
                </div>
            )}

            {/* Sleek Quick Capture Modal */}
            {quickAddOpen && (
                <div className="fixed inset-0 z-50 bg-black/80 backdrop-blur-md flex items-center justify-center p-4 animate-in fade-in duration-150">
                    <div className="bg-[#121215] border border-zinc-800 rounded-2xl max-w-lg w-full p-6 shadow-2xl space-y-5">
                        <div className="flex items-center justify-between pb-3 border-b border-zinc-800/80">
                            <div className="flex items-center gap-2">
                                <div className="w-6 h-6 rounded-md bg-zinc-800 text-white flex items-center justify-center">
                                    <Sparkles size={14} />
                                </div>
                                <h2 className="font-semibold text-zinc-100 text-sm">Quick Capture</h2>
                            </div>
                            <button 
                                onClick={() => setQuickAddOpen(false)}
                                className="text-zinc-500 hover:text-zinc-300 p-1 rounded-md transition-colors"
                            >
                                <X size={16} />
                            </button>
                        </div>

                        {/* Tabs */}
                        <div className="flex gap-1.5 p-1 bg-zinc-900 rounded-xl text-xs border border-zinc-800">
                            <button 
                                type="button"
                                onClick={() => setQuickAddType('task')}
                                className={`flex-1 py-1.5 rounded-lg font-medium transition-all ${
                                    quickAddType === 'task' 
                                        ? 'bg-white text-zinc-950 font-semibold shadow-xs' 
                                        : 'text-zinc-400 hover:text-zinc-200'
                                }`}
                            >
                                New Task
                            </button>
                            <button 
                                type="button"
                                onClick={() => setQuickAddType('log')}
                                className={`flex-1 py-1.5 rounded-lg font-medium transition-all ${
                                    quickAddType === 'log' 
                                        ? 'bg-white text-zinc-950 font-semibold shadow-xs' 
                                        : 'text-zinc-400 hover:text-zinc-200'
                                }`}
                            >
                                Learning Log
                            </button>
                            <button 
                                type="button"
                                onClick={() => setQuickAddType('blocker')}
                                className={`flex-1 py-1.5 rounded-lg font-medium transition-all ${
                                    quickAddType === 'blocker' 
                                        ? 'bg-rose-500 text-white font-semibold shadow-xs' 
                                        : 'text-zinc-400 hover:text-zinc-200'
                                }`}
                            >
                                Blocker Alert
                            </button>
                        </div>

                        {quickAddType === 'task' ? (
                            <form onSubmit={handleCreateTask} className="space-y-4">
                                <div>
                                    <label className="block text-xs font-medium text-zinc-300 mb-1.5">Task Title</label>
                                    <input 
                                        type="text" 
                                        required
                                        autoFocus
                                        value={taskTitle}
                                        onChange={(e) => setTaskTitle(e.target.value)}
                                        placeholder="e.g. Implement Pydantic data validation in CLI parser"
                                        className="w-full bg-zinc-900 border border-zinc-700/80 rounded-xl px-3.5 py-2 text-xs text-zinc-100 placeholder-zinc-500 focus:outline-none focus:border-zinc-400 focus:ring-1 focus:ring-zinc-400 transition-all"
                                    />
                                </div>
                                <div className="grid grid-cols-2 gap-3">
                                    <div>
                                        <label className="block text-xs font-medium text-zinc-300 mb-1.5">Priority</label>
                                        <CustomSelect 
                                            value={taskPriority}
                                            onChange={(val) => setTaskPriority(val)}
                                            options={[
                                                { value: 'low', label: 'Low Priority', dot: 'bg-zinc-500' },
                                                { value: 'normal', label: 'Normal', dot: 'bg-zinc-300' },
                                                { value: 'high', label: 'High Priority', dot: 'bg-amber-400' },
                                                { value: 'critical', label: 'Critical / Blocker', dot: 'bg-rose-400' }
                                            ]}
                                            size="md"
                                            className="w-full justify-between"
                                        />
                                    </div>
                                    <div>
                                        <label className="block text-xs font-medium text-zinc-300 mb-1.5">Time Estimate</label>
                                        <input 
                                            type="number"
                                            value={taskEstimate}
                                            onChange={(e) => setTaskEstimate(e.target.value)}
                                            placeholder="Minutes (e.g. 60)"
                                            className="w-full bg-zinc-900 border border-zinc-700/80 rounded-xl px-3 py-2 text-xs text-zinc-200 focus:outline-none focus:border-zinc-400"
                                        />
                                    </div>
                                </div>
                                <div className="flex justify-end gap-2.5 pt-3 border-t border-zinc-800/80">
                                    <button 
                                        type="button" 
                                        onClick={() => setQuickAddOpen(false)}
                                        className="px-4 py-2 rounded-xl text-xs text-zinc-400 hover:text-zinc-200 transition-colors"
                                    >
                                        Cancel
                                    </button>
                                    <button 
                                        type="submit" 
                                        className="px-4 py-2 rounded-xl text-xs bg-white hover:bg-zinc-200 text-zinc-950 font-semibold shadow-sm transition-all"
                                    >
                                        Create Deliverable Task
                                    </button>
                                </div>
                            </form>
                        ) : quickAddType === 'blocker' ? (
                            <form onSubmit={handleCreateLog} className="space-y-4">
                                <div>
                                    <label className="block text-xs font-medium text-rose-300 mb-1.5 flex items-center gap-1.5">
                                        <ShieldAlert size={14} /> Blocker Description
                                    </label>
                                    <input 
                                        type="text" 
                                        required
                                        autoFocus
                                        value={logTitle}
                                        onChange={(e) => setLogTitle(e.target.value)}
                                        placeholder="e.g. PyTorch loss diverging on custom dataset loader"
                                        className="w-full bg-zinc-900 border border-rose-500/40 rounded-xl px-3.5 py-2 text-xs text-zinc-100 placeholder-zinc-500 focus:outline-none focus:border-rose-400 focus:ring-1 focus:ring-rose-400"
                                    />
                                </div>
                                <div>
                                    <label className="block text-xs font-medium text-zinc-300 mb-1.5">Root Cause & What Was Tried</label>
                                    <textarea 
                                        rows={3}
                                        value={logBody}
                                        onChange={(e) => setLogBody(e.target.value)}
                                        placeholder="Detailed error message, stack trace snippet, or hypothesis..."
                                        className="w-full bg-zinc-900 border border-zinc-700/80 rounded-xl px-3.5 py-2 text-xs text-zinc-100 placeholder-zinc-500 focus:outline-none focus:border-zinc-400"
                                    />
                                </div>
                                <div className="flex justify-end gap-2.5 pt-3 border-t border-zinc-800/80">
                                    <button 
                                        type="button" 
                                        onClick={() => setQuickAddOpen(false)}
                                        className="px-4 py-2 rounded-xl text-xs text-zinc-400 hover:text-zinc-200"
                                    >
                                        Cancel
                                    </button>
                                    <button 
                                        type="submit" 
                                        className="px-4 py-2 rounded-xl text-xs bg-rose-500 hover:bg-rose-400 text-white font-semibold shadow-sm transition-all"
                                    >
                                        Record Active Blocker
                                    </button>
                                </div>
                            </form>
                        ) : (
                            <form onSubmit={handleCreateLog} className="space-y-4">
                                <div className="grid grid-cols-2 gap-3">
                                    <div>
                                        <label className="block text-xs font-medium text-zinc-300 mb-1.5">Entry Type</label>
                                        <CustomSelect 
                                            value={logType}
                                            onChange={(val) => setLogType(val)}
                                            options={[
                                                { value: 'learning', label: 'Concept Insight', dot: 'bg-emerald-400' },
                                                { value: 'debugging', label: 'Debugging Resolution', dot: 'bg-amber-400' },
                                                { value: 'architecture', label: 'Architecture Decision', dot: 'bg-white' },
                                                { value: 'experiment', label: 'Experiment Outcome', dot: 'bg-zinc-300' }
                                            ]}
                                            size="md"
                                            className="w-full justify-between"
                                        />
                                    </div>
                                    <div>
                                        <label className="block text-xs font-medium text-zinc-300 mb-1.5">Title</label>
                                        <input 
                                            type="text" 
                                            required
                                            value={logTitle}
                                            onChange={(e) => setLogTitle(e.target.value)}
                                            placeholder="e.g. Pydantic v2 Migration"
                                            className="w-full bg-zinc-900 border border-zinc-700/80 rounded-xl px-3 py-2 text-xs text-zinc-100 placeholder-zinc-500 focus:outline-none focus:border-zinc-400"
                                        />
                                    </div>
                                </div>
                                <div>
                                    <label className="block text-xs font-medium text-zinc-300 mb-1.5">Key Takeaway</label>
                                    <input 
                                        type="text" 
                                        value={logTakeaway}
                                        onChange={(e) => setLogTakeaway(e.target.value)}
                                        placeholder="Core rule or lesson learned"
                                        className="w-full bg-zinc-900 border border-zinc-700/80 rounded-xl px-3 py-2 text-xs text-zinc-100 placeholder-zinc-500 focus:outline-none focus:border-zinc-400"
                                    />
                                </div>
                                <div>
                                    <label className="block text-xs font-medium text-zinc-300 mb-1.5">Notes & Context</label>
                                    <textarea 
                                        rows={2}
                                        value={logBody}
                                        onChange={(e) => setLogBody(e.target.value)}
                                        placeholder="Notes, references, or benchmark results..."
                                        className="w-full bg-zinc-900 border border-zinc-700/80 rounded-xl px-3 py-2 text-xs text-zinc-100 placeholder-zinc-500 focus:outline-none focus:border-zinc-400"
                                    />
                                </div>
                                <div className="flex justify-end gap-2.5 pt-3 border-t border-zinc-800/80">
                                    <button 
                                        type="button" 
                                        onClick={() => setQuickAddOpen(false)}
                                        className="px-4 py-2 rounded-xl text-xs text-zinc-400 hover:text-zinc-200"
                                    >
                                        Cancel
                                    </button>
                                    <button 
                                        type="submit" 
                                        className="px-4 py-2 rounded-xl text-xs bg-white hover:bg-zinc-200 text-zinc-950 font-semibold shadow-sm transition-all"
                                    >
                                        Save Journal Entry
                                    </button>
                                </div>
                            </form>
                        )}
                    </div>
                </div>
            )}
        </div>
    );
}
