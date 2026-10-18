'use client';

import React, { useState, useEffect } from 'react';
import { 
    Award, 
    ExternalLink, 
    ShieldCheck, 
    Plus, 
    CheckCircle2, 
    BookOpen, 
    Filter,
    Search,
    Check,
    X,
    Sparkles
} from 'lucide-react';
import { dashboardService } from '../../../services/dashboardService';
import CustomSelect from '../components/CustomSelect';

export default function SkillsPage() {
    const [skills, setSkills] = useState([]);
    const [selectedCategory, setSelectedCategory] = useState('all');
    const [searchQuery, setSearchQuery] = useState('');
    const [evidenceModalSkill, setEvidenceModalSkill] = useState(null);

    // Evidence form
    const [artifactUrl, setArtifactUrl] = useState('');
    const [validationMethod, setValidationMethod] = useState('');
    const [capabilityNote, setCapabilityNote] = useState('');

    const loadSkills = async () => {
        const data = await dashboardService.getSkills();
        setSkills(data);
    };

    useEffect(() => {
        loadSkills();

        const handleDataChange = () => loadSkills();
        window.addEventListener('dashboard_data_changed', handleDataChange);
        return () => window.removeEventListener('dashboard_data_changed', handleDataChange);
    }, []);

    const handleAttachEvidence = async (e) => {
        e.preventDefault();
        if (!evidenceModalSkill || !artifactUrl || !capabilityNote) return;

        await dashboardService.attachSkillEvidence(evidenceModalSkill.id, {
            url: artifactUrl,
            validation_method: validationMethod || 'Automated test suite + code review',
            independent_capability_note: capabilityNote
        });

        setArtifactUrl('');
        setValidationMethod('');
        setCapabilityNote('');
        setEvidenceModalSkill(null);
        loadSkills();
        window.dispatchEvent(new CustomEvent('dashboard_data_changed'));
    };

    const handleStatusChange = async (skillId, status) => {
        if (status === 'demonstrated') {
            const skill = skills.find(s => s.id === skillId);
            setEvidenceModalSkill(skill);
            return;
        }
        await dashboardService.updateSkill(skillId, { status });
        loadSkills();
        window.dispatchEvent(new CustomEvent('dashboard_data_changed'));
    };

    const categories = ['all', ...new Set(skills.map(s => s.category))];

    const filteredSkills = skills.filter(s => {
        if (selectedCategory !== 'all' && s.category !== selectedCategory) return false;
        if (searchQuery.trim()) {
            const q = searchQuery.toLowerCase();
            return s.name.toLowerCase().includes(q) || s.description.toLowerCase().includes(q);
        }
        return true;
    });

    const demonstratedCount = skills.filter(s => s.status === 'demonstrated').length;

    return (
        <div className="space-y-6 animate-in fade-in duration-200">
            {/* Header */}
            <div className="flex flex-col md:flex-row md:items-center justify-between gap-4 pb-6 border-b border-zinc-800/80">
                <div>
                    <h1 className="text-2xl md:text-3xl font-bold text-white tracking-tight flex items-center gap-3">
                        <Award size={26} className="text-zinc-200" />
                        Evidence-First Skill Taxonomy
                    </h1>
                    <p className="text-xs md:text-sm text-zinc-400 mt-1 max-w-2xl leading-relaxed">
                        Skills are validated through demonstrated work, tests, and code artifacts—never checked off by reading tutorials alone.
                    </p>
                </div>

                <div className="p-3 bg-[#111114] border border-zinc-800/80 rounded-2xl flex items-center gap-4 text-xs font-mono">
                    <div>
                        <span className="text-zinc-500 block text-[10px] uppercase font-semibold">Verified Competence</span>
                        <span className="text-base font-bold text-emerald-400">{demonstratedCount} / {skills.length}</span>
                    </div>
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
                        placeholder="Search skills, topics..."
                        className="w-full bg-zinc-900 border border-zinc-800 rounded-xl pl-9 pr-3 py-1.5 text-xs text-zinc-100 placeholder-zinc-500 focus:outline-none focus:border-zinc-400"
                    />
                </div>

                {/* Category Filter Pills */}
                <div className="flex items-center gap-1.5 overflow-x-auto pb-1 sm:pb-0 scrollbar-none no-scrollbar">
                    {categories.map(cat => (
                        <button
                            key={cat}
                            onClick={() => setSelectedCategory(cat)}
                            className={`px-3 py-1 rounded-lg text-xs capitalize whitespace-nowrap font-medium transition-all ${
                                selectedCategory === cat 
                                    ? 'bg-zinc-800 text-white shadow-xs border border-zinc-700/80' 
                                    : 'text-zinc-400 hover:text-zinc-200 hover:bg-zinc-800/50'
                            }`}
                        >
                            {cat}
                        </button>
                    ))}
                </div>
            </div>

            {/* Skills Catalog Grid */}
            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                {filteredSkills.map(skill => {
                    const isDemonstrated = skill.status === 'demonstrated';
                    return (
                        <div 
                            key={skill.id}
                            className={`bg-[#111114] border rounded-2xl p-5 space-y-3 transition-all ${
                                isDemonstrated 
                                    ? 'border-emerald-500/30 bg-emerald-500/[0.02]' 
                                    : 'border-zinc-800/80 hover:border-zinc-700'
                            }`}
                        >
                            <div className="flex items-start justify-between gap-3">
                                <div>
                                    <span className="text-[10px] font-mono uppercase text-zinc-500 block mb-1">
                                        {skill.category}
                                    </span>
                                    <h3 className="text-sm font-semibold text-white tracking-tight">{skill.name}</h3>
                                </div>

                                <CustomSelect
                                    value={skill.status}
                                    onChange={(newStatus) => handleStatusChange(skill.id, newStatus)}
                                    options={[
                                        { value: 'not_started', label: 'Not Started', dot: 'bg-zinc-500' },
                                        { value: 'learning', label: 'Learning', dot: 'bg-zinc-300' },
                                        { value: 'practicing', label: 'Practicing', dot: 'bg-amber-400' },
                                        { value: 'demonstrated', label: 'Demonstrated', dot: 'bg-emerald-400' },
                                        { value: 'needs_refresh', label: 'Needs Refresh', dot: 'bg-rose-400' }
                                    ]}
                                    size="sm"
                                    align="right"
                                />
                            </div>

                            <p className="text-xs text-zinc-400 leading-relaxed">{skill.description}</p>

                            {skill.next_practice_action && (
                                <div className="text-[11px] text-zinc-300 bg-zinc-900/60 p-2.5 rounded-xl border border-zinc-800/80">
                                    <span className="text-zinc-200 font-semibold">Next Practice: </span>
                                    {skill.next_practice_action}
                                </div>
                            )}

                            {/* Evidence Box */}
                            {isDemonstrated && skill.evidence && skill.evidence.length > 0 && (
                                <div className="pt-2 border-t border-zinc-800/60 space-y-1.5">
                                    <div className="text-[10px] font-mono text-emerald-400 uppercase font-semibold flex items-center gap-1">
                                        <ShieldCheck size={12} /> Demonstrated Evidence:
                                    </div>
                                    {skill.evidence.map((ev, i) => (
                                        <div key={i} className="text-xs bg-emerald-500/5 border border-emerald-500/20 p-2.5 rounded-xl space-y-1">
                                            <a 
                                                href={ev.url} 
                                                target="_blank" 
                                                rel="noreferrer"
                                                className="text-emerald-400 font-semibold hover:underline flex items-center gap-1 text-[11px]"
                                            >
                                                Artifact / Repo Link <ExternalLink size={10} />
                                            </a>
                                            <div className="text-[11px] text-zinc-300">{ev.independent_capability_note}</div>
                                        </div>
                                    ))}
                                </div>
                            )}

                            {!isDemonstrated && (
                                <div className="pt-2 flex justify-end">
                                    <button 
                                        onClick={() => setEvidenceModalSkill(skill)}
                                        className="text-[11px] text-zinc-300 hover:text-white flex items-center gap-1 font-medium"
                                    >
                                        <Plus size={12} /> Attach Proof of Mastery
                                    </button>
                                </div>
                            )}
                        </div>
                    );
                })}
            </div>

            {/* Evidence Modal */}
            {evidenceModalSkill && (
                <div className="fixed inset-0 z-50 bg-black/80 backdrop-blur-md flex items-center justify-center p-4 animate-in fade-in duration-150">
                    <div className="bg-[#121215] border border-zinc-800 rounded-2xl max-w-lg w-full p-6 shadow-2xl space-y-4">
                        <div className="flex items-center justify-between pb-3 border-b border-zinc-800/80">
                            <div>
                                <h2 className="font-semibold text-white text-sm">Validate Skill Mastery</h2>
                                <span className="text-xs text-zinc-400 font-mono">{evidenceModalSkill.name}</span>
                            </div>
                            <button 
                                onClick={() => setEvidenceModalSkill(null)}
                                className="text-zinc-500 hover:text-zinc-300 p-1"
                            >
                                <X size={16} />
                            </button>
                        </div>

                        <form onSubmit={handleAttachEvidence} className="space-y-4">
                            <div>
                                <label className="block text-xs font-medium text-zinc-300 mb-1.5">
                                    Artifact or Repository Link *
                                </label>
                                <input 
                                    type="url" 
                                    required
                                    autoFocus
                                    value={artifactUrl}
                                    onChange={(e) => setArtifactUrl(e.target.value)}
                                    placeholder="https://github.com/..."
                                    className="w-full bg-zinc-900 border border-zinc-700/80 rounded-xl px-3.5 py-2 text-xs text-zinc-100 placeholder-zinc-500 focus:outline-none focus:border-zinc-400"
                                />
                            </div>

                            <div>
                                <label className="block text-xs font-medium text-zinc-300 mb-1.5">
                                    Validation Method
                                </label>
                                <input 
                                    type="text" 
                                    value={validationMethod}
                                    onChange={(e) => setValidationMethod(e.target.value)}
                                    placeholder="e.g. Automated pytest suite, benchmark latency test, live deployment"
                                    className="w-full bg-zinc-900 border border-zinc-700/80 rounded-xl px-3.5 py-2 text-xs text-zinc-100 placeholder-zinc-500 focus:outline-none focus:border-zinc-400"
                                />
                            </div>

                            <div>
                                <label className="block text-xs font-medium text-zinc-300 mb-1.5">
                                    Independent Capability Note *
                                </label>
                                <textarea 
                                    rows={3}
                                    required
                                    value={capabilityNote}
                                    onChange={(e) => setCapabilityNote(e.target.value)}
                                    placeholder="What can you now independently explain, build, and debug without relying on tutorials?"
                                    className="w-full bg-zinc-900 border border-zinc-700/80 rounded-xl px-3.5 py-2 text-xs text-zinc-100 placeholder-zinc-500 focus:outline-none focus:border-zinc-400"
                                />
                            </div>

                            <div className="flex justify-end gap-2.5 pt-3 border-t border-zinc-800/80">
                                <button 
                                    type="button" 
                                    onClick={() => setEvidenceModalSkill(null)}
                                    className="px-4 py-2 rounded-xl text-xs text-zinc-400 hover:text-zinc-200"
                                >
                                    Cancel
                                </button>
                                <button 
                                    type="submit" 
                                    className="px-4 py-2 rounded-xl text-xs bg-white hover:bg-zinc-200 text-zinc-950 font-semibold shadow-sm transition-all"
                                >
                                    Confirm Demonstrated
                                </button>
                            </div>
                        </form>
                    </div>
                </div>
            )}
        </div>
    );
}
