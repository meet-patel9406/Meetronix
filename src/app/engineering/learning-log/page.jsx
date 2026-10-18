'use client';

import React, { useState, useEffect } from 'react';
import { 
    BookOpen, 
    Plus, 
    ShieldAlert, 
    Wrench, 
    FlaskConical, 
    Lightbulb, 
    Calendar,
    ArrowRight,
    Search,
    X,
    Filter
} from 'lucide-react';
import { dashboardService } from '../../../services/dashboardService';
import CustomSelect from '../components/CustomSelect';

export default function LearningLogPage() {
    const [logs, setLogs] = useState([]);
    const [activeTab, setActiveTab] = useState('all');
    const [searchQuery, setSearchQuery] = useState('');
    const [isCreateOpen, setIsCreateOpen] = useState(false);

    // Form fields
    const [title, setTitle] = useState('');
    const [entryType, setEntryType] = useState('learning');
    const [body, setBody] = useState('');
    const [whatTried, setWhatTried] = useState('');
    const [result, setResult] = useState('');
    const [takeaway, setTakeaway] = useState('');
    const [nextAction, setNextAction] = useState('');

    const loadLogs = async () => {
        const data = await dashboardService.getLearningLogs();
        setLogs(data);
    };

    useEffect(() => {
        loadLogs();

        const handleDataChange = () => loadLogs();
        window.addEventListener('dashboard_data_changed', handleDataChange);
        return () => window.removeEventListener('dashboard_data_changed', handleDataChange);
    }, []);

    const handleCreateLog = async (e) => {
        e.preventDefault();
        if (!title.trim()) return;

        await dashboardService.createLearningLog({
            title,
            entry_type: entryType,
            body,
            what_tried: whatTried,
            result,
            takeaway,
            next_action: nextAction
        });

        setTitle('');
        setBody('');
        setWhatTried('');
        setResult('');
        setTakeaway('');
        setNextAction('');
        setIsCreateOpen(false);
        loadLogs();
        window.dispatchEvent(new CustomEvent('dashboard_data_changed'));
    };

    const filteredLogs = logs.filter(l => {
        if (activeTab !== 'all' && l.entry_type !== activeTab) return false;
        if (searchQuery.trim()) {
            const q = searchQuery.toLowerCase();
            return l.title.toLowerCase().includes(q) || 
                   l.body?.toLowerCase().includes(q) || 
                   l.takeaway?.toLowerCase().includes(q);
        }
        return true;
    });

    const typeIcons = {
        learning: Lightbulb,
        blocker: ShieldAlert,
        debugging: Wrench,
        experiment: FlaskConical,
        decision: BookOpen,
        reflection: BookOpen
    };

    return (
        <div className="space-y-6 animate-in fade-in duration-200">
            {/* Header */}
            <div className="flex flex-col md:flex-row md:items-center justify-between gap-4 pb-6 border-b border-zinc-800/80">
                <div>
                    <h1 className="text-2xl md:text-3xl font-bold text-white tracking-tight flex items-center gap-3">
                        <BookOpen size={26} className="text-zinc-200" />
                        Engineering Journal &amp; Blocker Radar
                    </h1>
                    <p className="text-xs md:text-sm text-zinc-400 mt-1 max-w-2xl leading-relaxed">
                        Capture debugging breakthroughs, active blockers, targeted theory unblocks, and experimental outcomes.
                    </p>
                </div>

                <button 
                    onClick={() => setIsCreateOpen(true)}
                    className="px-4 py-2 bg-white hover:bg-zinc-200 text-zinc-950 font-semibold text-xs rounded-xl flex items-center gap-1.5 shadow-sm active:scale-[0.98] transition-all self-start md:self-auto"
                >
                    <Plus size={14} /> New Log Entry
                </button>
            </div>

            {/* Filter & Search Bar */}
            <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 bg-[#111114] p-3 rounded-2xl border border-zinc-800/80 text-xs">
                {/* Search */}
                <div className="relative flex-1 max-w-xs">
                    <Search size={14} className="absolute left-3 top-1/2 -translate-y-1/2 text-zinc-500" />
                    <input 
                        type="text"
                        value={searchQuery}
                        onChange={(e) => setSearchQuery(e.target.value)}
                        placeholder="Search logs, takeaways..."
                        className="w-full bg-zinc-900 border border-zinc-800 rounded-xl pl-9 pr-3 py-1.5 text-xs text-zinc-100 placeholder-zinc-500 focus:outline-none focus:border-zinc-400"
                    />
                </div>

                {/* Type Filters */}
                <div className="flex items-center gap-1.5 overflow-x-auto pb-1 sm:pb-0 scrollbar-none no-scrollbar">
                    {['all', 'learning', 'blocker', 'debugging', 'experiment', 'decision'].map(t => (
                        <button
                            key={t}
                            onClick={() => setActiveTab(t)}
                            className={`px-3 py-1 rounded-lg text-xs capitalize whitespace-nowrap font-medium transition-all ${
                                activeTab === t 
                                    ? 'bg-zinc-800 text-white shadow-xs border border-zinc-700/80' 
                                    : 'text-zinc-400 hover:text-zinc-200 hover:bg-zinc-800/50'
                            }`}
                        >
                            {t}
                        </button>
                    ))}
                </div>
            </div>

            {/* Log Entries List */}
            <div className="space-y-4">
                {filteredLogs.length === 0 ? (
                    <div className="p-12 text-center text-xs text-zinc-500 bg-[#111114] rounded-2xl border border-zinc-800/80">
                        No log entries found. Click New Log Entry to record a debugging breakthrough or concept.
                    </div>
                ) : (
                    filteredLogs.map(log => {
                        const Icon = typeIcons[log.entry_type] || BookOpen;
                        const isBlocker = log.entry_type === 'blocker';

                        return (
                            <div 
                                key={log.id}
                                className={`bg-[#111114] border rounded-2xl p-5 space-y-3 transition-all ${
                                    isBlocker 
                                        ? 'border-rose-500/30 bg-rose-500/[0.02]' 
                                        : 'border-zinc-800/80 hover:border-zinc-700'
                                }`}
                            >
                                <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-2 pb-2.5 border-b border-zinc-800/60">
                                    <div className="flex items-center gap-2.5">
                                        <div className={`p-1.5 rounded-lg ${
                                            isBlocker 
                                                ? 'bg-rose-500/10 text-rose-400' 
                                                : 'bg-zinc-800 text-zinc-300'
                                        }`}>
                                            <Icon size={16} />
                                        </div>
                                        <h2 className="text-sm font-semibold text-white tracking-tight">{log.title}</h2>
                                    </div>
                                    <div className="flex items-center gap-2 text-[10px] font-mono text-zinc-400">
                                        <span className="uppercase px-2 py-0.5 rounded-md bg-zinc-900 border border-zinc-800">{log.entry_type}</span>
                                        <span>{new Date(log.created_at).toLocaleDateString()}</span>
                                    </div>
                                </div>

                                <p className="text-xs text-zinc-300 leading-relaxed">{log.body}</p>

                                {(log.what_tried || log.result) && (
                                    <div className="grid grid-cols-1 md:grid-cols-2 gap-3 pt-1">
                                        {log.what_tried && (
                                            <div className="p-3 rounded-xl bg-zinc-900/60 border border-zinc-800/80 text-xs">
                                                <div className="text-[10px] font-mono text-zinc-400 uppercase mb-1">What Was Tried:</div>
                                                <div className="text-zinc-200">{log.what_tried}</div>
                                            </div>
                                        )}
                                        {log.result && (
                                            <div className="p-3 rounded-xl bg-zinc-900/60 border border-zinc-800/80 text-xs">
                                                <div className="text-[10px] font-mono text-zinc-400 uppercase mb-1">Result &amp; Observation:</div>
                                                <div className="text-zinc-200">{log.result}</div>
                                            </div>
                                        )}
                                    </div>
                                )}

                                {log.takeaway && (
                                    <div className="p-3 rounded-xl bg-zinc-900/80 border border-zinc-700/80 text-xs text-zinc-200">
                                        <span className="text-white font-semibold">Engineering Takeaway: </span>
                                        {log.takeaway}
                                    </div>
                                )}
                            </div>
                        );
                    })
                )}
            </div>

            {/* Create Log Modal */}
            {isCreateOpen && (
                <div className="fixed inset-0 z-50 bg-black/80 backdrop-blur-md flex items-center justify-center p-4 animate-in fade-in duration-150">
                    <div className="bg-[#121215] border border-zinc-800 rounded-2xl max-w-lg w-full p-6 shadow-2xl space-y-4">
                        <div className="flex items-center justify-between pb-3 border-b border-zinc-800/80">
                            <h2 className="font-semibold text-white text-sm">Create Journal Entry</h2>
                            <button 
                                onClick={() => setIsCreateOpen(false)}
                                className="text-zinc-500 hover:text-zinc-300 p-1"
                            >
                                <X size={16} />
                            </button>
                        </div>

                        <form onSubmit={handleCreateLog} className="space-y-4">
                            <div className="grid grid-cols-2 gap-3">
                                <div>
                                    <label className="block text-xs font-medium text-zinc-300 mb-1.5">Entry Type</label>
                                    <CustomSelect 
                                        value={entryType}
                                        onChange={(val) => setEntryType(val)}
                                        options={[
                                            { value: 'learning', label: 'Concept & Principle', dot: 'bg-emerald-400' },
                                            { value: 'blocker', label: 'Technical Blocker', dot: 'bg-rose-400' },
                                            { value: 'debugging', label: 'Debugging Session', dot: 'bg-amber-400' },
                                            { value: 'experiment', label: 'Experiment Outcome', dot: 'bg-zinc-300' },
                                            { value: 'decision', label: 'Architecture Decision', dot: 'bg-white' }
                                        ]}
                                        size="md"
                                        className="w-full justify-between"
                                    />
                                </div>

                                <div>
                                    <label className="block text-xs font-medium text-zinc-300 mb-1.5">Title *</label>
                                    <input 
                                        type="text" 
                                        required
                                        autoFocus
                                        value={title}
                                        onChange={(e) => setTitle(e.target.value)}
                                        placeholder="e.g. Memory leak in dataloader workers"
                                        className="w-full bg-zinc-900 border border-zinc-700/80 rounded-xl px-3.5 py-2 text-xs text-zinc-100 placeholder-zinc-500 focus:outline-none focus:border-zinc-400"
                                    />
                                </div>
                            </div>

                            <div>
                                <label className="block text-xs font-medium text-zinc-300 mb-1.5">Context &amp; Description</label>
                                <textarea 
                                    rows={2}
                                    value={body}
                                    onChange={(e) => setBody(e.target.value)}
                                    placeholder="Describe the issue, benchmark run, or concept investigated..."
                                    className="w-full bg-zinc-900 border border-zinc-700/80 rounded-xl px-3.5 py-2 text-xs text-zinc-100 placeholder-zinc-500 focus:outline-none focus:border-zinc-400"
                                />
                            </div>

                            <div className="grid grid-cols-2 gap-3">
                                <div>
                                    <label className="block text-xs font-medium text-zinc-300 mb-1.5">What Was Tried</label>
                                    <input 
                                        type="text" 
                                        value={whatTried}
                                        onChange={(e) => setWhatTried(e.target.value)}
                                        placeholder="Hypothesis or code modification"
                                        className="w-full bg-zinc-900 border border-zinc-700/80 rounded-xl px-3.5 py-2 text-xs text-zinc-100 placeholder-zinc-500 focus:outline-none focus:border-zinc-400"
                                    />
                                </div>

                                <div>
                                    <label className="block text-xs font-medium text-zinc-300 mb-1.5">Result &amp; Observation</label>
                                    <input 
                                        type="text" 
                                        value={result}
                                        onChange={(e) => setResult(e.target.value)}
                                        placeholder="Outcome, error output, latency diff"
                                        className="w-full bg-zinc-900 border border-zinc-700/80 rounded-xl px-3.5 py-2 text-xs text-zinc-100 placeholder-zinc-500 focus:outline-none focus:border-zinc-400"
                                    />
                                </div>
                            </div>

                            <div>
                                <label className="block text-xs font-medium text-zinc-300 mb-1.5">Core Engineering Takeaway</label>
                                <input 
                                    type="text" 
                                    value={takeaway}
                                    onChange={(e) => setTakeaway(e.target.value)}
                                    placeholder="Rule of thumb or lesson for production"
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
                                    Save Entry
                                </button>
                            </div>
                        </form>
                    </div>
                </div>
            )}
        </div>
    );
}
