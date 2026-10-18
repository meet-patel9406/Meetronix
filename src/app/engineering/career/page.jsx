'use client';

import React, { useState, useEffect } from 'react';
import { 
    Briefcase, 
    Plus, 
    ExternalLink, 
    Calendar, 
    MapPin, 
    CheckCircle2, 
    Clock, 
    AlertCircle,
    ArrowRight,
    Search,
    X,
    Building2,
    ShieldCheck
} from 'lucide-react';
import { dashboardService } from '../../../services/dashboardService';
import CustomSelect from '../components/CustomSelect';

export default function CareerPage() {
    const [opportunities, setOpportunities] = useState([]);
    const [isCreateOpen, setIsCreateOpen] = useState(false);
    const [statusFilter, setStatusFilter] = useState('all');
    const [searchQuery, setSearchQuery] = useState('');

    // Form fields
    const [org, setOrg] = useState('');
    const [roleTitle, setRoleTitle] = useState('');
    const [location, setLocation] = useState('');
    const [sourceUrl, setSourceUrl] = useState('');
    const [status, setStatus] = useState('researching');
    const [requiredSkills, setRequiredSkills] = useState('');
    const [evidenceGaps, setEvidenceGaps] = useState('');
    const [nextAction, setNextAction] = useState('');
    const [nextActionDue, setNextActionDue] = useState('');

    const loadOpportunities = async () => {
        const data = await dashboardService.getCareerOps();
        setOpportunities(data);
    };

    useEffect(() => {
        loadOpportunities();

        const handleDataChange = () => loadOpportunities();
        window.addEventListener('dashboard_data_changed', handleDataChange);
        return () => window.removeEventListener('dashboard_data_changed', handleDataChange);
    }, []);

    const handleCreateOp = async (e) => {
        e.preventDefault();
        if (!org.trim() || !roleTitle.trim()) return;

        await dashboardService.createCareerOp({
            organization: org,
            role_title: roleTitle,
            location: location || 'Remote / Hybrid',
            source_url: sourceUrl,
            application_status: status,
            required_skill_slugs: requiredSkills.split(',').map(s => s.trim()).filter(Boolean),
            evidence_gaps: evidenceGaps.split('\n').map(g => g.trim()).filter(Boolean),
            next_action: nextAction,
            next_action_due: nextActionDue || new Date(Date.now() + 7 * 86400000).toISOString().split('T')[0]
        });

        setOrg('');
        setRoleTitle('');
        setLocation('');
        setSourceUrl('');
        setRequiredSkills('');
        setEvidenceGaps('');
        setNextAction('');
        setIsCreateOpen(false);
        loadOpportunities();
        window.dispatchEvent(new CustomEvent('dashboard_data_changed'));
    };

    const handleStatusChange = async (opId, newStatus) => {
        await dashboardService.updateCareerOp(opId, { application_status: newStatus });
        loadOpportunities();
        window.dispatchEvent(new CustomEvent('dashboard_data_changed'));
    };

    const filtered = opportunities.filter(op => {
        if (statusFilter !== 'all' && op.application_status !== statusFilter) return false;
        if (searchQuery.trim()) {
            const q = searchQuery.toLowerCase();
            return op.organization.toLowerCase().includes(q) || 
                   op.role_title.toLowerCase().includes(q) || 
                   op.location?.toLowerCase().includes(q);
        }
        return true;
    });

    return (
        <div className="space-y-6 animate-in fade-in duration-200">
            {/* Header */}
            <div className="flex flex-col md:flex-row md:items-center justify-between gap-4 pb-6 border-b border-zinc-800/80">
                <div>
                    <h1 className="text-2xl md:text-3xl font-bold text-zinc-100 tracking-tight flex items-center gap-3">
                        <Briefcase size={26} className="text-zinc-100" />
                        Career Opportunities &amp; Skill Gap Auditor
                    </h1>
                    <p className="text-xs md:text-sm text-zinc-400 mt-1 max-w-2xl leading-relaxed">
                        Track target engineering roles, reverse-engineer recurring tech requirements into portfolio evidence, and eliminate skill gaps.
                    </p>
                </div>

                <button 
                    onClick={() => setIsCreateOpen(true)}
                    className="px-4 py-2 bg-white hover:bg-zinc-200 text-zinc-950 font-semibold text-xs rounded-xl flex items-center gap-1.5 shadow-sm active:scale-[0.98] transition-all self-start md:self-auto"
                >
                    <Plus size={14} /> Track Opportunity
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
                        placeholder="Search company, role, location..."
                        className="w-full bg-zinc-900 border border-zinc-800 rounded-xl pl-9 pr-3 py-1.5 text-xs text-zinc-100 placeholder-zinc-500 focus:outline-none focus:border-zinc-400"
                    />
                </div>

                {/* Status Filter */}
                <div className="flex items-center gap-1.5 overflow-x-auto pb-1 sm:pb-0 scrollbar-none no-scrollbar">
                    {['all', 'watching', 'researching', 'ready_to_apply', 'applied', 'interviewing', 'offer'].map(st => (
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

            {/* Opportunities List */}
            <div className="space-y-4">
                {filtered.length === 0 ? (
                    <div className="p-12 text-center text-xs text-zinc-500 bg-[#111114] rounded-2xl border border-zinc-800/80">
                        No opportunities tracked in this filter. Click Track Opportunity to audit target engineering postings.
                    </div>
                ) : (
                    filtered.map(op => (
                        <div key={op.id} className="bg-[#111114] border border-zinc-800/80 hover:border-zinc-700/80 rounded-2xl p-5 space-y-3.5 transition-all shadow-sm">
                            <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 pb-3 border-b border-zinc-800/60">
                                <div>
                                    <div className="flex items-center gap-2">
                                        <h2 className="text-sm font-semibold text-zinc-100 tracking-tight">{op.role_title}</h2>
                                        <span className="text-xs text-zinc-400">at <span className="text-zinc-200 font-semibold">{op.organization}</span></span>
                                    </div>
                                    <div className="flex items-center gap-3 mt-1 text-[11px] text-zinc-400 font-mono">
                                        <span className="flex items-center gap-1"><MapPin size={11} className="text-zinc-400" /> {op.location}</span>
                                        <span>•</span>
                                        <span>Logged {op.date_found}</span>
                                    </div>
                                </div>

                                <div className="flex items-center gap-2.5">
                                    {op.source_url && (
                                        <a 
                                            href={op.source_url} 
                                            target="_blank" 
                                            rel="noreferrer"
                                            className="p-1.5 rounded-lg bg-zinc-900 hover:bg-zinc-800 text-zinc-400 hover:text-zinc-200 border border-zinc-800 transition-colors"
                                            title="View Job Listing"
                                        >
                                            <ExternalLink size={14} />
                                        </a>
                                    )}

                                    <CustomSelect
                                        value={op.application_status}
                                        onChange={(newStatus) => handleStatusChange(op.id, newStatus)}
                                        options={[
                                            { value: 'watching', label: 'Watching', dot: 'bg-zinc-400' },
                                            { value: 'researching', label: 'Researching', dot: 'bg-zinc-300' },
                                            { value: 'ready_to_apply', label: 'Ready to Apply', dot: 'bg-amber-400' },
                                            { value: 'applied', label: 'Applied', dot: 'bg-amber-400' },
                                            { value: 'screening', label: 'Screening', dot: 'bg-amber-400' },
                                            { value: 'interviewing', label: 'Interviewing', dot: 'bg-emerald-400' },
                                            { value: 'offer', label: 'Offer', dot: 'bg-emerald-400' },
                                            { value: 'rejected', label: 'Rejected', dot: 'bg-rose-400' }
                                        ]}
                                        size="sm"
                                        align="right"
                                    />
                                </div>
                            </div>

                            {/* Required Skills & Gaps */}
                            <div className="grid grid-cols-1 md:grid-cols-2 gap-3 text-xs">
                                <div className="p-3 rounded-xl bg-zinc-900/60 border border-zinc-800/60 space-y-1.5">
                                    <div className="text-[10px] font-mono text-zinc-400 uppercase tracking-wider">Required Capabilities:</div>
                                    <div className="flex flex-wrap gap-1.5">
                                        {op.required_skill_slugs?.map(s => (
                                            <span key={s} className="px-2 py-0.5 rounded-lg bg-zinc-800 border border-zinc-700/60 text-[11px] text-zinc-300 font-mono">
                                                {s}
                                            </span>
                                        ))}
                                    </div>
                                </div>

                                <div className="p-3 rounded-xl bg-amber-500/[0.03] border border-amber-500/15 space-y-1.5">
                                    <div className="text-[10px] font-mono text-amber-400 uppercase tracking-wider">Evidence Gaps To Bridge:</div>
                                    <ul className="space-y-1 text-zinc-300 text-[11px]">
                                        {op.evidence_gaps?.map((gap, i) => (
                                            <li key={i} className="flex items-center gap-1.5">
                                                <span className="text-amber-400">▪</span> {gap}
                                            </li>
                                        ))}
                                    </ul>
                                </div>
                            </div>

                            {/* Next Action */}
                            {op.next_action && (
                                <div className="pt-2 border-t border-zinc-800/60 flex items-center justify-between text-xs">
                                    <div className="text-zinc-300">
                                        <span className="text-zinc-200 font-semibold">Next Action: </span>
                                        {op.next_action}
                                    </div>
                                    {op.next_action_due && (
                                        <span className="text-[10px] font-mono text-zinc-400">
                                            Target: {op.next_action_due}
                                        </span>
                                    )}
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
                            <h2 className="font-semibold text-zinc-100 text-sm">Track New Role Opportunity</h2>
                            <button 
                                onClick={() => setIsCreateOpen(false)}
                                className="text-zinc-500 hover:text-zinc-300 p-1"
                            >
                                <X size={16} />
                            </button>
                        </div>

                        <form onSubmit={handleCreateOp} className="space-y-3.5">
                            <div className="grid grid-cols-2 gap-3">
                                <div>
                                    <label className="block text-xs font-medium text-zinc-300 mb-1">Company / Organization *</label>
                                    <input 
                                        type="text" 
                                        required
                                        autoFocus
                                        value={org}
                                        onChange={(e) => setOrg(e.target.value)}
                                        placeholder="e.g. Canva, Atlassian"
                                        className="w-full bg-zinc-900 border border-zinc-700/80 rounded-xl px-3 py-2 text-xs text-zinc-100 placeholder-zinc-500 focus:outline-none focus:border-zinc-400"
                                    />
                                </div>
                                <div>
                                    <label className="block text-xs font-medium text-zinc-300 mb-1">Role Title *</label>
                                    <input 
                                        type="text" 
                                        required
                                        value={roleTitle}
                                        onChange={(e) => setRoleTitle(e.target.value)}
                                        placeholder="e.g. ML Engineer"
                                        className="w-full bg-zinc-900 border border-zinc-700/80 rounded-xl px-3 py-2 text-xs text-zinc-100 placeholder-zinc-500 focus:outline-none focus:border-zinc-400"
                                    />
                                </div>
                            </div>

                            <div className="grid grid-cols-2 gap-3">
                                <div>
                                    <label className="block text-xs font-medium text-zinc-300 mb-1">Location</label>
                                    <input 
                                        type="text" 
                                        value={location}
                                        onChange={(e) => setLocation(e.target.value)}
                                        placeholder="Sydney / Remote"
                                        className="w-full bg-zinc-900 border border-zinc-700/80 rounded-xl px-3 py-2 text-xs text-zinc-100 placeholder-zinc-500 focus:outline-none focus:border-zinc-400"
                                    />
                                </div>
                                <div>
                                    <label className="block text-xs font-medium text-zinc-300 mb-1">Source URL</label>
                                    <input 
                                        type="url" 
                                        value={sourceUrl}
                                        onChange={(e) => setSourceUrl(e.target.value)}
                                        placeholder="https://linkedin.com/..."
                                        className="w-full bg-zinc-900 border border-zinc-700/80 rounded-xl px-3 py-2 text-xs text-zinc-100 placeholder-zinc-500 focus:outline-none focus:border-zinc-400"
                                    />
                                </div>
                            </div>

                            <div>
                                <label className="block text-xs font-medium text-zinc-300 mb-1">Required Skills (Comma-separated slugs)</label>
                                <input 
                                    type="text" 
                                    value={requiredSkills}
                                    onChange={(e) => setRequiredSkills(e.target.value)}
                                    placeholder="python-engineering, pytorch-fundamentals, docker"
                                    className="w-full bg-zinc-900 border border-zinc-700/80 rounded-xl px-3 py-2 text-xs text-zinc-100 placeholder-zinc-500 focus:outline-none focus:border-zinc-400"
                                />
                            </div>

                            <div>
                                <label className="block text-xs font-medium text-zinc-300 mb-1">Evidence Gaps To Bridge (One per line)</label>
                                <textarea 
                                    rows={2}
                                    value={evidenceGaps}
                                    onChange={(e) => setEvidenceGaps(e.target.value)}
                                    placeholder="Need live containerized demo link&#10;PyTorch distributed test benchmarks"
                                    className="w-full bg-zinc-900 border border-zinc-700/80 rounded-xl px-3 py-2 text-xs text-zinc-100 placeholder-zinc-500 focus:outline-none focus:border-zinc-400"
                                />
                            </div>

                            <div className="grid grid-cols-2 gap-3">
                                <div>
                                    <label className="block text-xs font-medium text-zinc-300 mb-1">Immediate Next Action</label>
                                    <input 
                                        type="text" 
                                        value={nextAction}
                                        onChange={(e) => setNextAction(e.target.value)}
                                        placeholder="e.g. Audit required PyTorch skills"
                                        className="w-full bg-zinc-900 border border-zinc-700/80 rounded-xl px-3 py-2 text-xs text-zinc-100 placeholder-zinc-500 focus:outline-none focus:border-zinc-400"
                                    />
                                </div>
                                <div>
                                    <label className="block text-xs font-medium text-zinc-300 mb-1">Next Action Due Date</label>
                                    <input 
                                        type="date" 
                                        value={nextActionDue}
                                        onChange={(e) => setNextActionDue(e.target.value)}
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
                                    Track Opportunity
                                </button>
                            </div>
                        </form>
                    </div>
                </div>
            )}
        </div>
    );
}
