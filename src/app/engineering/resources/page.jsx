'use client';

import React, { useState, useEffect } from 'react';
import { 
    Library, 
    Plus, 
    ExternalLink, 
    Book, 
    FileText, 
    Video, 
    Compass, 
    Bookmark, 
    CheckCircle2,
    Search,
    X,
    FolderGit2
} from 'lucide-react';
import { dashboardService } from '../../../services/dashboardService';
import CustomSelect from '../components/CustomSelect';

export default function ResourcesPage() {
    const [resources, setResources] = useState([]);
    const [isCreateOpen, setIsCreateOpen] = useState(false);
    const [statusFilter, setStatusFilter] = useState('all');
    const [searchQuery, setSearchQuery] = useState('');

    // Form fields
    const [title, setTitle] = useState('');
    const [url, setUrl] = useState('');
    const [type, setType] = useState('documentation');
    const [source, setSource] = useState('');
    const [whyUseful, setWhyUseful] = useState('');
    const [status, setStatus] = useState('queued');

    const loadResources = async () => {
        const data = await dashboardService.getResources();
        setResources(data);
    };

    useEffect(() => {
        loadResources();

        const handleDataChange = () => loadResources();
        window.addEventListener('dashboard_data_changed', handleDataChange);
        return () => window.removeEventListener('dashboard_data_changed', handleDataChange);
    }, []);

    const handleCreateResource = async (e) => {
        e.preventDefault();
        if (!title.trim()) return;

        await dashboardService.createResource({
            title,
            url,
            resource_type: type,
            source,
            why_useful: whyUseful,
            status
        });

        setTitle('');
        setUrl('');
        setSource('');
        setWhyUseful('');
        setIsCreateOpen(false);
        loadResources();
        window.dispatchEvent(new CustomEvent('dashboard_data_changed'));
    };

    const filtered = resources.filter(r => {
        if (statusFilter !== 'all' && r.status !== statusFilter) return false;
        if (searchQuery.trim()) {
            const q = searchQuery.toLowerCase();
            return r.title.toLowerCase().includes(q) || 
                   r.source?.toLowerCase().includes(q) || 
                   r.why_useful?.toLowerCase().includes(q);
        }
        return true;
    });

    return (
        <div className="space-y-6 animate-in fade-in duration-200">
            {/* Header */}
            <div className="flex flex-col md:flex-row md:items-center justify-between gap-4 pb-6 border-b border-zinc-800/80">
                <div>
                    <h1 className="text-2xl md:text-3xl font-bold text-zinc-100 tracking-tight flex items-center gap-3">
                        <Library size={26} className="text-zinc-100" />
                        Curated Engineering Library
                    </h1>
                    <p className="text-xs md:text-sm text-zinc-400 mt-1 max-w-2xl leading-relaxed">
                        High-signal books, official docs, and deep-dive papers mapped to active milestones. Avoid generic tutorial hoarding.
                    </p>
                </div>

                <button 
                    onClick={() => setIsCreateOpen(true)}
                    className="px-4 py-2 bg-white hover:bg-zinc-200 text-zinc-950 font-semibold text-xs rounded-xl flex items-center gap-1.5 shadow-sm active:scale-[0.98] transition-all self-start md:self-auto"
                >
                    <Plus size={14} /> Add Resource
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
                        placeholder="Search books, docs, authors..."
                        className="w-full bg-zinc-900 border border-zinc-800 rounded-xl pl-9 pr-3 py-1.5 text-xs text-zinc-100 placeholder-zinc-500 focus:outline-none focus:border-zinc-400"
                    />
                </div>

                {/* Filter Row */}
                <div className="flex items-center gap-1.5 overflow-x-auto pb-1 sm:pb-0 scrollbar-none no-scrollbar">
                    {['all', 'queued', 'in_use', 'completed', 'reference'].map(st => (
                        <button
                            key={st}
                            onClick={() => setStatusFilter(st)}
                            className={`px-3 py-1 rounded-lg text-xs capitalize whitespace-nowrap font-medium transition-all ${
                                statusFilter === st 
                                    ? 'bg-zinc-800 text-white shadow-xs border border-zinc-700/80' 
                                    : 'text-zinc-400 hover:text-zinc-200 hover:bg-zinc-800/50'
                            }`}
                        >
                            {st.replace('_', ' ')}
                        </button>
                    ))}
                </div>
            </div>

            {/* Resources Grid */}
            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-5">
                {filtered.length === 0 ? (
                    <div className="col-span-full p-12 text-center text-xs text-zinc-500 bg-[#111114] rounded-2xl border border-zinc-800/80">
                        No technical resources found matching this filter.
                    </div>
                ) : (
                    filtered.map(res => (
                        <div 
                            key={res.id} 
                            className="bg-[#111114] border border-zinc-800/80 hover:border-zinc-700/80 rounded-2xl p-5 flex flex-col justify-between transition-all shadow-sm group"
                        >
                            <div className="space-y-3">
                                <div className="flex items-center justify-between gap-2">
                                    <span className="font-mono text-[10px] uppercase text-zinc-400 bg-zinc-900 px-2 py-0.5 rounded-md border border-zinc-800">
                                        {res.source || res.resource_type}
                                    </span>
                                    <span className={`text-[10px] font-mono px-2 py-0.5 rounded-full capitalize ${
                                        res.status === 'in_use' ? 'bg-amber-500/10 text-amber-400 border border-amber-500/20' :
                                        res.status === 'completed' ? 'bg-emerald-500/10 text-emerald-400 border border-emerald-500/20' :
                                        'bg-zinc-800 text-zinc-300 border border-zinc-700/60'
                                    }`}>
                                        {res.status.replace('_', ' ')}
                                    </span>
                                </div>

                                <h3 className="text-xs font-semibold text-zinc-100 tracking-tight line-clamp-2 group-hover:text-white transition-colors">
                                    {res.title}
                                </h3>

                                {res.why_useful && (
                                    <p className="text-[11px] text-zinc-400 leading-relaxed line-clamp-3">
                                        {res.why_useful}
                                    </p>
                                )}
                            </div>

                            {res.url && (
                                <div className="pt-3 border-t border-zinc-800/60 mt-4">
                                    <a 
                                        href={res.url} 
                                        target="_blank" 
                                        rel="noreferrer"
                                        className="text-[11px] text-zinc-300 hover:text-white flex items-center gap-1 font-medium transition-colors"
                                    >
                                        Open Reference <ExternalLink size={11} />
                                    </a>
                                </div>
                            )}
                        </div>
                    ))
                )}
            </div>

            {/* Create Modal */}
            {isCreateOpen && (
                <div className="fixed inset-0 z-50 bg-black/80 backdrop-blur-md flex items-center justify-center p-4 animate-in fade-in duration-150">
                    <div className="bg-[#111114] border border-zinc-800 rounded-2xl max-w-lg w-full p-6 shadow-2xl space-y-4">
                        <div className="flex items-center justify-between pb-3 border-b border-zinc-800/80">
                            <h2 className="font-semibold text-zinc-100 text-sm">Add Curated Resource</h2>
                            <button 
                                onClick={() => setIsCreateOpen(false)}
                                className="text-zinc-500 hover:text-zinc-300 p-1"
                            >
                                <X size={16} />
                            </button>
                        </div>

                        <form onSubmit={handleCreateResource} className="space-y-3.5">
                            <div>
                                <label className="block text-xs font-medium text-zinc-300 mb-1">Title *</label>
                                <input 
                                    type="text" 
                                    required
                                    autoFocus
                                    value={title}
                                    onChange={(e) => setTitle(e.target.value)}
                                    placeholder="e.g. Designing Data-Intensive Applications"
                                    className="w-full bg-zinc-900 border border-zinc-700/80 rounded-xl px-3.5 py-2 text-xs text-zinc-100 placeholder-zinc-500 focus:outline-none focus:border-zinc-400"
                                />
                            </div>

                            <div className="grid grid-cols-2 gap-3">
                                <div>
                                    <label className="block text-xs font-medium text-zinc-300 mb-1">URL / Link</label>
                                    <input 
                                        type="url" 
                                        value={url}
                                        onChange={(e) => setUrl(e.target.value)}
                                        placeholder="https://..."
                                        className="w-full bg-zinc-900 border border-zinc-700/80 rounded-xl px-3 py-2 text-xs text-zinc-100 placeholder-zinc-500 focus:outline-none focus:border-zinc-400"
                                    />
                                </div>
                                <div>
                                    <label className="block text-xs font-medium text-zinc-300 mb-1">Source / Author</label>
                                    <input 
                                        type="text" 
                                        value={source}
                                        onChange={(e) => setSource(e.target.value)}
                                        placeholder="e.g. Martin Kleppmann"
                                        className="w-full bg-zinc-900 border border-zinc-700/80 rounded-xl px-3 py-2 text-xs text-zinc-100 placeholder-zinc-500 focus:outline-none focus:border-zinc-400"
                                    />
                                </div>
                            </div>

                            <div className="grid grid-cols-2 gap-3">
                                <div>
                                    <label className="block text-xs font-medium text-zinc-300 mb-1">Type</label>
                                    <CustomSelect 
                                        value={type}
                                        onChange={(val) => setType(val)}
                                        options={[
                                            { value: 'book', label: 'Book', dot: 'bg-zinc-400' },
                                            { value: 'documentation', label: 'Documentation', dot: 'bg-zinc-400' },
                                            { value: 'article', label: 'Paper / Article', dot: 'bg-zinc-400' },
                                            { value: 'course', label: 'Course / Tutorial', dot: 'bg-zinc-400' },
                                            { value: 'tool', label: 'Tool / Benchmark', dot: 'bg-zinc-400' }
                                        ]}
                                        size="md"
                                        className="w-full justify-between"
                                    />
                                </div>
                                <div>
                                    <label className="block text-xs font-medium text-zinc-300 mb-1">Status</label>
                                    <CustomSelect 
                                        value={status}
                                        onChange={(val) => setStatus(val)}
                                        options={[
                                            { value: 'queued', label: 'Queued', dot: 'bg-zinc-400' },
                                            { value: 'in_use', label: 'In Use', dot: 'bg-amber-400' },
                                            { value: 'completed', label: 'Completed', dot: 'bg-emerald-400' },
                                            { value: 'reference', label: 'Reference', dot: 'bg-zinc-400' }
                                        ]}
                                        size="md"
                                        className="w-full justify-between"
                                    />
                                </div>
                            </div>

                            <div>
                                <label className="block text-xs font-medium text-zinc-300 mb-1">Why is this useful? (Relevance)</label>
                                <textarea 
                                    rows={2}
                                    value={whyUseful}
                                    onChange={(e) => setWhyUseful(e.target.value)}
                                    placeholder="Explain how this unblocks a specific milestone or project..."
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
                                    Save Resource
                                </button>
                            </div>
                        </form>
                    </div>
                </div>
            )}
        </div>
    );
}
