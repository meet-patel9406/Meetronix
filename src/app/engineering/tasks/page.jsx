'use client';

import React, { useState, useEffect } from 'react';
import { 
    CheckSquare, 
    Plus, 
    Filter, 
    CheckCircle2, 
    Circle, 
    Clock, 
    Trash2, 
    AlertCircle,
    LayoutGrid,
    List,
    AlertTriangle,
    Search,
    ChevronRight,
    Tag,
    X,
    Check
} from 'lucide-react';
import { dashboardService } from '../../../services/dashboardService';
import CustomSelect from '../components/CustomSelect';

export default function TasksPage() {
    const [tasks, setTasks] = useState([]);
    const [viewMode, setViewMode] = useState('kanban'); // 'kanban' | 'list'
    const [filterPriority, setFilterPriority] = useState('all');
    const [searchQuery, setSearchQuery] = useState('');
    const [isCreateOpen, setIsCreateOpen] = useState(false);

    // Form fields
    const [title, setTitle] = useState('');
    const [description, setDescription] = useState('');
    const [priority, setPriority] = useState('normal');
    const [dueDate, setDueDate] = useState('');
    const [estimate, setEstimate] = useState(60);
    const [tags, setTags] = useState('');

    const loadTasks = async () => {
        const data = await dashboardService.getTasks();
        setTasks(data);
    };

    useEffect(() => {
        loadTasks();

        const handleDataChange = () => loadTasks();
        window.addEventListener('dashboard_data_changed', handleDataChange);
        return () => window.removeEventListener('dashboard_data_changed', handleDataChange);
    }, []);

    const handleCreateTask = async (e) => {
        e.preventDefault();
        if (!title.trim()) return;

        await dashboardService.createTask({
            title,
            description,
            priority,
            due_date: dueDate || new Date(Date.now() + 7 * 86400000).toISOString().split('T')[0],
            estimate_minutes: Number(estimate) || 60,
            tags: tags.split(',').map(t => t.trim()).filter(Boolean),
            status: 'todo'
        });

        setTitle('');
        setDescription('');
        setTags('');
        setIsCreateOpen(false);
        loadTasks();
    };

    const handleStatusChange = async (taskId, nextStatus) => {
        await dashboardService.updateTask(taskId, { status: nextStatus });
        loadTasks();
    };

    const handleDeleteTask = async (taskId) => {
        if (confirm('Delete this task?')) {
            await dashboardService.deleteTask(taskId);
            loadTasks();
        }
    };

    const filteredTasks = tasks.filter(t => {
        if (filterPriority !== 'all' && t.priority !== filterPriority) return false;
        if (searchQuery.trim() && !t.title.toLowerCase().includes(searchQuery.toLowerCase()) && !t.description?.toLowerCase().includes(searchQuery.toLowerCase())) {
            return false;
        }
        return true;
    });

    const columns = [
        { key: 'todo', label: 'To Do', dotColor: 'bg-zinc-400', badgeClass: 'bg-zinc-800 text-zinc-300' },
        { key: 'in_progress', label: 'In Progress', dotColor: 'bg-amber-400', badgeClass: 'bg-amber-500/10 text-amber-400 border border-amber-500/20' },
        { key: 'blocked', label: 'Blocked', dotColor: 'bg-rose-400', badgeClass: 'bg-rose-500/10 text-rose-400 border border-rose-500/20' },
        { key: 'done', label: 'Completed', dotColor: 'bg-emerald-400', badgeClass: 'bg-emerald-500/10 text-emerald-400 border border-emerald-500/20' }
    ];

    return (
        <div className="space-y-6 animate-in fade-in duration-200">
            {/* Header & Actions */}
            <div className="flex flex-col md:flex-row md:items-center justify-between gap-4 pb-6 border-b border-zinc-800/80">
                <div>
                    <h1 className="text-2xl md:text-3xl font-bold text-white tracking-tight flex items-center gap-3">
                        <CheckSquare size={26} className="text-zinc-200" />
                        Engineering Task Board
                    </h1>
                    <p className="text-xs md:text-sm text-zinc-400 mt-1 max-w-2xl leading-relaxed">
                        Granular deliverables with observable outcomes. Prioritize tasks that validate module boundaries, create testable engineering artifacts, and eliminate blockers.
                    </p>
                </div>

                <div className="flex items-center gap-3">
                    {/* View Switcher */}
                    <div className="flex p-1 bg-zinc-900 border border-zinc-800 rounded-xl">
                        <button 
                            onClick={() => setViewMode('kanban')}
                            className={`p-1.5 rounded-lg text-xs font-medium transition-all ${
                                viewMode === 'kanban' ? 'bg-zinc-800 text-white shadow-xs' : 'text-zinc-400 hover:text-zinc-200'
                            }`}
                            title="Kanban Board View"
                        >
                            <LayoutGrid size={15} />
                        </button>
                        <button 
                            onClick={() => setViewMode('list')}
                            className={`p-1.5 rounded-lg text-xs font-medium transition-all ${
                                viewMode === 'list' ? 'bg-zinc-800 text-white shadow-xs' : 'text-zinc-400 hover:text-zinc-200'
                            }`}
                            title="Table List View"
                        >
                            <List size={15} />
                        </button>
                    </div>

                    <button 
                        onClick={() => setIsCreateOpen(true)}
                        className="px-4 py-2 bg-white hover:bg-zinc-200 text-zinc-950 font-semibold text-xs rounded-xl flex items-center gap-1.5 shadow-sm active:scale-[0.98] transition-all"
                    >
                        <Plus size={14} /> New Task
                    </button>
                </div>
            </div>

            {/* Filter & Search Bar */}
            <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 bg-[#111114] p-3 rounded-2xl border border-zinc-800/80 text-xs">
                {/* Search Input */}
                <div className="relative flex-1 max-w-xs">
                    <Search size={14} className="absolute left-3 top-1/2 -translate-y-1/2 text-zinc-500" />
                    <input 
                        type="text"
                        value={searchQuery}
                        onChange={(e) => setSearchQuery(e.target.value)}
                        placeholder="Search tasks, descriptions..."
                        className="w-full bg-zinc-900 border border-zinc-800 rounded-xl pl-9 pr-3 py-1.5 text-xs text-zinc-100 placeholder-zinc-500 focus:outline-none focus:border-zinc-400"
                    />
                </div>

                {/* Priority Filter Pills */}
                <div className="flex items-center gap-1.5 flex-wrap">
                    <span className="text-zinc-500 flex items-center gap-1 pr-1 text-[11px] font-mono">
                        <Filter size={11} /> Priority:
                    </span>
                    {['all', 'critical', 'high', 'normal', 'low'].map(p => {
                        const count = p === 'all' 
                            ? tasks.length 
                            : tasks.filter(t => t.priority === p).length;

                        return (
                            <button
                                key={p}
                                onClick={() => setFilterPriority(p)}
                                className={`px-2.5 py-1 rounded-lg capitalize font-mono text-[11px] transition-all ${
                                    filterPriority === p 
                                        ? 'bg-zinc-800 text-white font-semibold shadow-xs border border-zinc-700/80' 
                                        : 'text-zinc-400 hover:text-zinc-200 hover:bg-zinc-800/50'
                                }`}
                            >
                                {p} <span className="opacity-60 text-[10px]">({count})</span>
                            </button>
                        );
                    })}
                </div>
            </div>

            {/* Task Views */}
            {viewMode === 'kanban' ? (
                <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-4">
                    {columns.map(col => {
                        const colTasks = filteredTasks.filter(t => t.status === col.key);
                        return (
                            <div key={col.key} className="bg-[#111114] border border-zinc-800/80 rounded-2xl p-4 flex flex-col min-h-[520px]">
                                {/* Column Header */}
                                <div className="flex items-center justify-between pb-3 mb-3 border-b border-zinc-800/80">
                                    <div className="flex items-center gap-2">
                                        <span className={`w-2 h-2 rounded-full ${col.dotColor}`} />
                                        <span className="text-xs font-semibold text-zinc-200 tracking-wide">{col.label}</span>
                                    </div>
                                    <span className={`text-[10px] font-mono px-2 py-0.5 rounded-full ${col.badgeClass}`}>
                                        {colTasks.length}
                                    </span>
                                </div>

                                {/* Column Cards */}
                                <div className="space-y-3 flex-1 overflow-y-auto">
                                    {colTasks.length === 0 ? (
                                        <div className="h-32 border border-dashed border-zinc-800 rounded-xl flex items-center justify-center text-xs text-zinc-500">
                                            No tasks
                                        </div>
                                    ) : (
                                        colTasks.map(task => (
                                            <div 
                                                key={task.id} 
                                                className="p-3.5 bg-zinc-900/80 hover:bg-zinc-800/80 border border-zinc-800 hover:border-zinc-700 rounded-xl space-y-2.5 transition-all shadow-xs group"
                                            >
                                                <div className="flex items-start justify-between gap-2">
                                                    <h3 className="text-xs font-medium text-zinc-200 leading-snug group-hover:text-white transition-colors">
                                                        {task.title}
                                                    </h3>
                                                    <button 
                                                        onClick={() => handleDeleteTask(task.id)}
                                                        className="opacity-0 group-hover:opacity-100 text-zinc-500 hover:text-rose-400 p-1 rounded transition-opacity"
                                                        title="Delete Task"
                                                    >
                                                        <Trash2 size={12} />
                                                    </button>
                                                </div>

                                                {task.description && (
                                                    <p className="text-[11px] text-zinc-400 line-clamp-2 leading-relaxed">
                                                        {task.description}
                                                    </p>
                                                )}

                                                {task.blocker_note && (
                                                    <div className="p-2 rounded-lg bg-rose-500/10 border border-rose-500/20 text-[10px] text-rose-300">
                                                        Blocker: {task.blocker_note}
                                                    </div>
                                                )}

                                                {/* Card Footer */}
                                                <div className="flex items-center justify-between pt-2 border-t border-zinc-800/80 text-[10px] font-mono">
                                                    <span className={`px-1.5 py-0.5 rounded capitalize font-medium ${
                                                        task.priority === 'critical' ? 'text-rose-400 bg-rose-500/10 border border-rose-500/20' :
                                                        task.priority === 'high' ? 'text-amber-400 bg-amber-500/10 border border-amber-500/20' :
                                                        'text-zinc-400 bg-zinc-800 border border-zinc-700/50'
                                                    }`}>
                                                        {task.priority}
                                                    </span>

                                                    {/* Quick Status Move Custom Dropdown */}
                                                    <CustomSelect
                                                        value={task.status}
                                                        onChange={(newStatus) => handleStatusChange(task.id, newStatus)}
                                                        options={[
                                                            { value: 'todo', label: 'To Do', dot: 'bg-zinc-400' },
                                                            { value: 'in_progress', label: 'In Progress', dot: 'bg-amber-400' },
                                                            { value: 'blocked', label: 'Blocked', dot: 'bg-rose-400' },
                                                            { value: 'done', label: 'Done', dot: 'bg-emerald-400' }
                                                        ]}
                                                        size="sm"
                                                        align="right"
                                                    />
                                                </div>
                                            </div>
                                        ))
                                    )}
                                </div>
                            </div>
                        );
                    })}
                </div>
            ) : (
                /* Table List View */
                <div className="bg-[#111114] border border-zinc-800/80 rounded-2xl overflow-hidden divide-y divide-zinc-800/60 shadow-sm">
                    {filteredTasks.length === 0 ? (
                        <div className="p-12 text-center text-xs text-zinc-500">
                            No tasks matching this filter.
                        </div>
                    ) : (
                        filteredTasks.map(task => (
                            <div key={task.id} className="p-4 flex items-center justify-between gap-4 hover:bg-zinc-800/30 transition-colors">
                                <div className="flex items-center gap-3.5 min-w-0">
                                    <button 
                                        onClick={() => handleStatusChange(task.id, task.status === 'done' ? 'todo' : 'done')}
                                        className="text-zinc-500 hover:text-white transition-colors shrink-0"
                                    >
                                        {task.status === 'done' ? (
                                            <div className="w-4 h-4 rounded-full bg-emerald-500/20 text-emerald-400 flex items-center justify-center border border-emerald-500/40">
                                                <Check size={11} />
                                            </div>
                                        ) : (
                                            <div className="w-4 h-4 rounded-full border border-zinc-600 hover:border-zinc-300" />
                                        )}
                                    </button>
                                    <div className="min-w-0">
                                        <div className={`text-xs font-medium ${task.status === 'done' ? 'line-through text-zinc-500' : 'text-zinc-200'}`}>
                                            {task.title}
                                        </div>
                                        <div className="text-[11px] text-zinc-400 line-clamp-1">{task.description}</div>
                                    </div>
                                </div>

                                <div className="flex items-center gap-3 shrink-0 text-xs font-mono">
                                    <span className={`px-2 py-0.5 rounded text-[10px] capitalize font-medium ${
                                        task.priority === 'critical' ? 'text-rose-400 bg-rose-500/10 border border-rose-500/20' :
                                        task.priority === 'high' ? 'text-amber-400 bg-amber-500/10 border border-amber-500/20' :
                                        'text-zinc-400 bg-zinc-800 border border-zinc-700/60'
                                    }`}>
                                        {task.priority}
                                    </span>
                                    <span className="text-zinc-400 text-[11px] hidden sm:inline">Due {task.due_date}</span>
                                    <button 
                                        onClick={() => handleDeleteTask(task.id)}
                                        className="text-zinc-500 hover:text-rose-400 p-1 rounded transition-colors"
                                        title="Delete"
                                    >
                                        <Trash2 size={13} />
                                    </button>
                                </div>
                            </div>
                        ))
                    )}
                </div>
            )}

            {/* Create Task Modal */}
            {isCreateOpen && (
                <div className="fixed inset-0 z-50 bg-black/80 backdrop-blur-md flex items-center justify-center p-4 animate-in fade-in duration-150">
                    <div className="bg-[#121215] border border-zinc-800 rounded-2xl max-w-lg w-full p-6 shadow-2xl space-y-4">
                        <div className="flex items-center justify-between pb-3 border-b border-zinc-800/80">
                            <h2 className="font-semibold text-white text-sm">Create Engineering Task</h2>
                            <button 
                                onClick={() => setIsCreateOpen(false)}
                                className="text-zinc-500 hover:text-zinc-300 p-1 rounded-md"
                            >
                                <X size={16} />
                            </button>
                        </div>

                        <form onSubmit={handleCreateTask} className="space-y-4">
                            <div>
                                <label className="block text-xs font-medium text-zinc-300 mb-1.5">Task Title *</label>
                                <input 
                                    type="text" 
                                    required
                                    autoFocus
                                    value={title}
                                    onChange={(e) => setTitle(e.target.value)}
                                    placeholder="e.g. Write integration test for corrupted CSV rows"
                                    className="w-full bg-zinc-900 border border-zinc-700/80 rounded-xl px-3.5 py-2 text-xs text-zinc-100 placeholder-zinc-500 focus:outline-none focus:border-zinc-400"
                                />
                            </div>

                            <div>
                                <label className="block text-xs font-medium text-zinc-300 mb-1.5">Description & Acceptance Criteria</label>
                                <textarea 
                                    rows={2}
                                    value={description}
                                    onChange={(e) => setDescription(e.target.value)}
                                    placeholder="Specific outcome, acceptance test, or edge case handled..."
                                    className="w-full bg-zinc-900 border border-zinc-700/80 rounded-xl px-3.5 py-2 text-xs text-zinc-100 placeholder-zinc-500 focus:outline-none focus:border-zinc-400"
                                />
                            </div>

                            <div className="grid grid-cols-2 gap-3">
                                <div>
                                    <label className="block text-xs font-medium text-zinc-300 mb-1.5">Priority</label>
                                    <CustomSelect 
                                        value={priority}
                                        onChange={(val) => setPriority(val)}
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
                                    <label className="block text-xs font-medium text-zinc-300 mb-1.5">Due Date</label>
                                    <input 
                                        type="date"
                                        value={dueDate}
                                        onChange={(e) => setDueDate(e.target.value)}
                                        className="w-full bg-zinc-900 border border-zinc-700/80 rounded-xl px-3 py-2 text-xs text-zinc-200 focus:outline-none focus:border-zinc-400"
                                    />
                                </div>
                            </div>

                            <div className="grid grid-cols-2 gap-3">
                                <div>
                                    <label className="block text-xs font-medium text-zinc-300 mb-1.5">Estimate (Minutes)</label>
                                    <input 
                                        type="number"
                                        value={estimate}
                                        onChange={(e) => setEstimate(e.target.value)}
                                        className="w-full bg-zinc-900 border border-zinc-700/80 rounded-xl px-3 py-2 text-xs text-zinc-200 focus:outline-none focus:border-zinc-400"
                                    />
                                </div>

                                <div>
                                    <label className="block text-xs font-medium text-zinc-300 mb-1.5">Tags (Comma-separated)</label>
                                    <input 
                                        type="text" 
                                        value={tags}
                                        onChange={(e) => setTags(e.target.value)}
                                        placeholder="python, pytest, cli"
                                        className="w-full bg-zinc-900 border border-zinc-700/80 rounded-xl px-3 py-2 text-xs text-zinc-200 focus:outline-none focus:border-zinc-400"
                                    />
                                </div>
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
                                    Create Task
                                </button>
                            </div>
                        </form>
                    </div>
                </div>
            )}
        </div>
    );
}
