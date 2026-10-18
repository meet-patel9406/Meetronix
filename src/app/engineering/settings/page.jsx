'use client';

import React, { useState } from 'react';
import { 
    Settings, 
    Download, 
    Upload, 
    RotateCcw, 
    Database, 
    ShieldCheck, 
    Check, 
    AlertTriangle,
    FileJson,
    FileSpreadsheet,
    Server,
    HardDrive
} from 'lucide-react';
import { dashboardService } from '../../../services/dashboardService';
import { isSupabaseConfigured } from '../../../lib/supabase';

export default function SettingsPage() {
    const [statusMessage, setStatusMessage] = useState('');
    const [importJson, setImportJson] = useState('');
    const [isImporting, setIsImporting] = useState(false);

    const hasSupabase = isSupabaseConfigured();

    const handleExportJson = async () => {
        const data = await dashboardService.exportData();
        const blob = new Blob([JSON.stringify(data, null, 2)], { type: 'application/json' });
        const url = URL.createObjectURL(blob);
        const a = document.createElement('a');
        a.href = url;
        a.download = `aiml-engineering-os-export-${new Date().toISOString().split('T')[0]}.json`;
        a.click();
        setStatusMessage('JSON Export generated successfully.');
        setTimeout(() => setStatusMessage(''), 3000);
    };

    const handleExportCsv = async () => {
        const tasks = await dashboardService.getTasks();
        const headers = ['id', 'title', 'status', 'priority', 'due_date', 'estimate_minutes'];
        const rows = tasks.map(t => [
            t.id,
            `"${(t.title || '').replace(/"/g, '""')}"`,
            t.status,
            t.priority,
            t.due_date,
            t.estimate_minutes
        ].join(','));
        const csvContent = [headers.join(','), ...rows].join('\n');
        const blob = new Blob([csvContent], { type: 'text/csv' });
        const url = URL.createObjectURL(blob);
        const a = document.createElement('a');
        a.href = url;
        a.download = `aiml-tasks-${new Date().toISOString().split('T')[0]}.csv`;
        a.click();
        setStatusMessage('Tasks CSV Export generated successfully.');
        setTimeout(() => setStatusMessage(''), 3000);
    };

    const handleResetSeed = async () => {
        if (confirm('Reset to the canonical 12-month seed roadmap? This will re-initialize default tasks, skills, and milestones.')) {
            await dashboardService.resetToCanonicalSeed();
            setStatusMessage('Reset to canonical seed data complete.');
            setTimeout(() => {
                setStatusMessage('');
                window.location.reload();
            }, 1000);
        }
    };

    const handleImport = async () => {
        try {
            const parsed = JSON.parse(importJson);
            await dashboardService.importData(parsed);
            setStatusMessage('Import successfully restored.');
            setIsImporting(false);
            setImportJson('');
            setTimeout(() => {
                setStatusMessage('');
                window.location.reload();
            }, 1000);
        } catch (e) {
            alert('Invalid JSON: ' + e.message);
        }
    };

    return (
        <div className="space-y-8 animate-in fade-in duration-200">
            {/* Header */}
            <div className="pb-6 border-b border-zinc-800/80">
                <h1 className="text-2xl md:text-3xl font-bold text-zinc-100 tracking-tight flex items-center gap-3">
                    <Settings size={26} className="text-zinc-100" />
                    Settings &amp; Data Governance
                </h1>
                <p className="text-xs md:text-sm text-zinc-400 mt-1 max-w-2xl leading-relaxed">
                    Export your full learning trajectory to portable JSON/CSV, configure Supabase credentials, or re-initialize canonical seed milestones.
                </p>
            </div>

            {statusMessage && (
                <div className="p-3.5 bg-emerald-500/10 border border-emerald-500/30 text-emerald-300 rounded-2xl text-xs font-mono flex items-center gap-2">
                    <Check size={14} className="text-emerald-400" /> {statusMessage}
                </div>
            )}

            {/* Storage Diagnostic Card */}
            <div className="bg-[#111114] border border-zinc-800/80 rounded-2xl p-6 space-y-4 shadow-sm">
                <div className="flex items-center justify-between pb-3 border-b border-zinc-800/60">
                    <div className="flex items-center gap-2.5">
                        <Database size={18} className="text-zinc-100" />
                        <h2 className="text-sm font-semibold text-zinc-100">Database &amp; Persistence Engine</h2>
                    </div>
                    <span className={`text-[10px] font-mono px-2.5 py-0.5 rounded-full font-semibold uppercase ${
                        hasSupabase ? 'bg-emerald-500/10 text-emerald-400 border border-emerald-500/20' : 'bg-zinc-800 text-zinc-300 border border-zinc-700/80'
                    }`}>
                        {hasSupabase ? '● Supabase Connected' : '● Browser LocalStorage Active'}
                    </span>
                </div>

                <p className="text-xs text-zinc-300 leading-relaxed">
                    {hasSupabase 
                        ? 'All user updates, skill proofs, and task statuses persist directly to your private Supabase Postgres tables protected by Row Level Security.'
                        : 'Your engineering OS is currently persisting to high-capacity local browser storage. All edits, tasks, skills, and weekly reviews survive reloads. You can connect to Supabase anytime by adding NEXT_PUBLIC_SUPABASE_URL and NEXT_PUBLIC_SUPABASE_ANON_KEY to your .env file.'
                    }
                </p>

                <div className="p-3 bg-zinc-900/80 border border-zinc-800 rounded-xl text-xs font-mono text-zinc-400 space-y-1">
                    <div>NEXT_PUBLIC_SUPABASE_URL: {process.env.NEXT_PUBLIC_SUPABASE_URL ? 'Configured' : 'Not set (using offline storage mode)'}</div>
                    <div>Schema Migration: Roadmap-MD-Module/supabase/migrations/001_initial_schema.sql</div>
                </div>
            </div>

            {/* Data Export & Backup */}
            <div className="bg-[#111114] border border-zinc-800/80 rounded-2xl p-6 space-y-4 shadow-sm">
                <div className="flex items-center gap-2.5 pb-3 border-b border-zinc-800/60">
                    <Download size={18} className="text-zinc-100" />
                    <h2 className="text-sm font-semibold text-zinc-100">Data Portability &amp; Backup</h2>
                </div>

                <p className="text-xs text-zinc-300 leading-relaxed">
                    You own your engineering records. Export your complete timeline including tasks, skills evidence, career applications, and reflection logs.
                </p>

                <div className="flex flex-wrap gap-3 pt-1">
                    <button 
                        onClick={handleExportJson}
                        className="px-4 py-2 bg-zinc-800 hover:bg-zinc-700 text-zinc-200 hover:text-white rounded-xl text-xs font-medium flex items-center gap-2 border border-zinc-700/60 shadow-xs transition-all"
                    >
                        <FileJson size={14} className="text-zinc-300" /> Export Full State (JSON)
                    </button>

                    <button 
                        onClick={handleExportCsv}
                        className="px-4 py-2 bg-zinc-800 hover:bg-zinc-700 text-zinc-200 hover:text-white rounded-xl text-xs font-medium flex items-center gap-2 border border-zinc-700/60 shadow-xs transition-all"
                    >
                        <FileSpreadsheet size={14} className="text-emerald-400" /> Export Tasks (CSV)
                    </button>
                </div>
            </div>

            {/* Import & Re-seed Actions */}
            <div className="bg-[#111114] border border-zinc-800/80 rounded-2xl p-6 space-y-4 shadow-sm">
                <div className="flex items-center gap-2.5 pb-3 border-b border-zinc-800/60">
                    <RotateCcw size={18} className="text-amber-400" />
                    <h2 className="text-sm font-semibold text-zinc-100">Maintenance &amp; Seed Tools</h2>
                </div>

                <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 p-4 bg-zinc-900/60 border border-zinc-800/60 rounded-xl">
                    <div>
                        <div className="text-xs font-semibold text-zinc-200">Reset Canonical Seed Data</div>
                        <div className="text-[11px] text-zinc-400 mt-0.5">
                            Re-applies the canonical 12-month roadmap from SEED_DATA.md.
                        </div>
                    </div>
                    <button 
                        onClick={handleResetSeed}
                        className="px-4 py-2 rounded-xl bg-zinc-800 hover:bg-zinc-700 text-zinc-200 font-mono text-xs border border-zinc-700/60 self-start sm:self-auto transition-colors"
                    >
                        Re-Seed Data
                    </button>
                </div>

                <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 p-4 bg-zinc-900/60 border border-zinc-800/60 rounded-xl">
                    <div>
                        <div className="text-xs font-semibold text-zinc-200">Restore / Import State</div>
                        <div className="text-[11px] text-zinc-400 mt-0.5">
                            Paste a previously exported JSON backup to restore your data.
                        </div>
                    </div>
                    <button 
                        onClick={() => setIsImporting(!isImporting)}
                        className="px-4 py-2 rounded-xl bg-zinc-800 hover:bg-zinc-700 text-zinc-200 font-mono text-xs border border-zinc-700/60 self-start sm:self-auto transition-colors"
                    >
                        {isImporting ? 'Close Import' : 'Import JSON'}
                    </button>
                </div>

                {isImporting && (
                    <div className="space-y-3 pt-2">
                        <textarea 
                            rows={5}
                            value={importJson}
                            onChange={(e) => setImportJson(e.target.value)}
                            placeholder="Paste JSON exported data here..."
                            className="w-full bg-zinc-900 border border-zinc-700/80 rounded-xl p-3 text-xs text-zinc-100 font-mono focus:outline-none focus:border-zinc-400"
                        />
                        <button 
                            onClick={handleImport}
                            className="px-4 py-2 bg-white hover:bg-zinc-200 text-zinc-950 font-semibold text-xs rounded-xl shadow-sm transition-all"
                        >
                            Validate &amp; Restore
                        </button>
                    </div>
                )}
            </div>
        </div>
    );
}
