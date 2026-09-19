import { useState, useRef, useEffect, useMemo } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { useAuth } from '@clerk/clerk-react';
import {
    HeartPulse, Zap, ShieldCheck, Layers, Cpu,
    CheckCircle2, AlertTriangle, XCircle, AlertCircle,
    ArrowUpRight, Search, RefreshCw, FileCode2,
    Flame, Sparkles, X, ChevronDown,
    Clock, FileText, Workflow, Gauge, Copy, Check,
    Star, Trash2, History, GitBranch, ExternalLink
} from 'lucide-react';
import DashboardLayout from '../components/DashboardLayout';

const API_URL = import.meta.env.VITE_API_URL || 'http://localhost:3000';

function formatDate(iso) {
    if (!iso) return '—';
    return new Date(iso).toLocaleDateString('en-US', { year: 'numeric', month: 'short', day: 'numeric' });
}

function formatNum(n) {
    if (n == null) return '—';
    if (n >= 1_000_000) return `${(n / 1_000_000).toFixed(1)}M`;
    if (n >= 1_000) return `${(n / 1_000).toFixed(1)}k`;
    return n.toLocaleString();
}

/* ─── Pillar Icon Helper ─── */
function getPillarIcon(id) {
    switch (id) {
        case 'architecture': return Layers;
        case 'health': return Cpu;
        case 'testing': return CheckCircle2;
        case 'security': return ShieldCheck;
        case 'documentation': return FileText;
        case 'devops': return Workflow;
        default: return Zap;
    }
}

/* ─── Color Helper for Scores ─── */
function getScoreColor(score) {
    if (score >= 85) return { text: 'text-emerald-400', bg: 'bg-emerald-500/10', border: 'border-emerald-500/30', stroke: '#34d399' };
    if (score >= 70) return { text: 'text-[#A6C8FF]', bg: 'bg-[#A6C8FF]/10', border: 'border-[#A6C8FF]/30', stroke: '#A6C8FF' };
    if (score >= 55) return { text: 'text-amber-400', bg: 'bg-amber-500/10', border: 'border-amber-500/30', stroke: '#fbbf24' };
    return { text: 'text-rose-400', bg: 'bg-rose-500/10', border: 'border-rose-500/30', stroke: '#f87171' };
}

/* ─── Technical Debt Badge ─── */
function DebtBadge({ level }) {
    const config = {
        Low: { color: 'text-emerald-400', bg: 'bg-emerald-500/10', border: 'border-emerald-500/30' },
        Moderate: { color: 'text-amber-400', bg: 'bg-amber-500/10', border: 'border-amber-500/30' },
        High: { color: 'text-rose-400', bg: 'bg-rose-500/10', border: 'border-rose-500/30' },
        Critical: { color: 'text-rose-500', bg: 'bg-rose-950/40', border: 'border-rose-500/50' }
    };
    const c = config[level] || config.Moderate;

    return (
        <span className={`inline-flex items-center gap-1.5 rounded-full border px-3 py-1 text-xs font-semibold ${c.color} ${c.bg} ${c.border}`}>
            <Flame className="h-3.5 w-3.5 shrink-0" />
            {level} Tech Debt
        </span>
    );
}

/* ─── Radial Gauge ─── */
function RadialScoreGauge({ score, grade }) {
    const radius = 68;
    const strokeWidth = 10;
    const circumference = 2 * Math.PI * radius;
    const progress = Math.min(100, Math.max(0, score));
    const offset = circumference - (progress / 100) * circumference;
    const { stroke, text } = getScoreColor(score);

    return (
        <div className="relative flex flex-col items-center justify-center p-2">
            <svg width="170" height="170" className="-rotate-90 transform">
                {/* Background track */}
                <circle
                    cx="85"
                    cy="85"
                    r={radius}
                    stroke="currentColor"
                    strokeWidth={strokeWidth}
                    fill="transparent"
                    className="text-white/8"
                />
                {/* Glowing progress arc */}
                <motion.circle
                    cx="85"
                    cy="85"
                    r={radius}
                    stroke={stroke}
                    strokeWidth={strokeWidth}
                    strokeDasharray={circumference}
                    initial={{ strokeDashoffset: circumference }}
                    animate={{ strokeDashoffset: offset }}
                    transition={{ duration: 1.2, ease: 'easeOut' }}
                    strokeLinecap="round"
                    fill="transparent"
                    style={{ filter: `drop-shadow(0 0 12px ${stroke}66)` }}
                />
            </svg>
            <div className="absolute inset-0 flex flex-col items-center justify-center text-center">
                <span className={`text-4xl font-black tracking-tight ${text}`}>{score}</span>
                <span className="text-[10px] font-bold uppercase tracking-widest text-slate-400">Score / 100</span>
                <span className="mt-1.5 rounded-md border border-white/10 bg-white/5 px-2.5 py-0.5 text-xs font-bold text-white font-mono shadow-sm">
                    Grade {grade}
                </span>
            </div>
        </div>
    );
}

/* ─── Pillar Score Card ─── */
function PillarCard({ pillar }) {
    const Icon = getPillarIcon(pillar.id);
    const { text, stroke } = getScoreColor(pillar.score);
    const [isExpanded, setIsExpanded] = useState(false);

    return (
        <div className="rounded-2xl border border-white/8 bg-slate-950/60 backdrop-blur-xl overflow-hidden transition-all duration-300 hover:border-white/15 hover:shadow-[0_4px_24px_rgba(255,159,252,0.06)]">
            <div className="p-5">
                <div className="flex items-start justify-between gap-3">
                    <div className="flex items-center gap-3">
                        <div className="grid h-10 w-10 place-items-center rounded-xl bg-white/5 border border-white/10 shrink-0 shadow-inner">
                            <Icon className="h-5 w-5 text-[#FF9FFC]" />
                        </div>
                        <div>
                            <h3 className="text-sm font-semibold text-white">{pillar.title}</h3>
                            <p className="text-[11px] text-slate-500 font-mono">Weight {pillar.weight}%</p>
                        </div>
                    </div>
                    <div className="text-right">
                        <span className={`text-xl font-bold font-mono ${text}`}>{pillar.score}</span>
                        <span className="text-xs text-slate-500">/100</span>
                    </div>
                </div>

                {/* Progress bar */}
                <div className="mt-3.5 h-1.5 w-full rounded-full bg-white/5 overflow-hidden">
                    <div
                        className="h-full rounded-full transition-all duration-700"
                        style={{ width: `${pillar.score}%`, backgroundColor: stroke, boxShadow: `0 0 8px ${stroke}66` }}
                    />
                </div>

                <p className="mt-3 text-xs text-slate-400 leading-relaxed">
                    {pillar.summary}
                </p>
            </div>

            {/* Checklist items toggle */}
            {pillar.items?.length > 0 && (
                <div className="border-t border-white/5 bg-white/2">
                    <button
                        onClick={() => setIsExpanded(!isExpanded)}
                        className="flex w-full items-center justify-between px-5 py-2.5 text-left text-xs font-medium text-slate-400 hover:text-slate-200 transition-colors"
                    >
                        <span>Detailed Checks ({pillar.items.length})</span>
                        <ChevronDown className={`h-3.5 w-3.5 transition-transform duration-200 ${isExpanded ? 'rotate-180' : ''}`} />
                    </button>

                    <AnimatePresence>
                        {isExpanded && (
                            <motion.div
                                initial={{ height: 0, opacity: 0 }}
                                animate={{ height: 'auto', opacity: 1 }}
                                exit={{ height: 0, opacity: 0 }}
                                className="px-5 pb-4 space-y-2 overflow-hidden"
                            >
                                {pillar.items.map((item, idx) => {
                                    let StatusIcon = CheckCircle2;
                                    let statusColor = 'text-emerald-400';
                                    if (item.status === 'warn') {
                                        StatusIcon = AlertTriangle;
                                        statusColor = 'text-amber-400';
                                    } else if (item.status === 'fail') {
                                        StatusIcon = XCircle;
                                        statusColor = 'text-rose-400';
                                    }

                                    return (
                                        <div key={idx} className="flex items-start gap-2.5 rounded-lg border border-white/5 bg-white/3 p-2.5 text-xs">
                                            <StatusIcon className={`mt-0.5 h-4 w-4 shrink-0 ${statusColor}`} />
                                            <div className="min-w-0 flex-1">
                                                <p className="font-medium text-slate-200">{item.label}</p>
                                                <p className="text-[11px] text-slate-400 mt-0.5">{item.note}</p>
                                            </div>
                                        </div>
                                    );
                                })}
                            </motion.div>
                        )}
                    </AnimatePresence>
                </div>
            )}
        </div>
    );
}

/* ─── Loading View ─── */
function QualityLoadingView() {
    const steps = [
        'Cloning remote repository into sandbox',
        'Parsing AST modules and dependency relationships',
        'Computing 6-pillar static heuristic scorecards',
        'Running Gemini AI architectural quality audit',
        'Synthesizing refactoring roadmap & final quality score'
    ];

    const [activeStep, setActiveStep] = useState(0);

    useEffect(() => {
        const interval = setInterval(() => {
            setActiveStep(prev => (prev < steps.length - 1 ? prev + 1 : prev));
        }, 3000);
        return () => clearInterval(interval);
    }, [steps.length]);

    return (
        <motion.div
            initial={{ opacity: 0, y: 14 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0 }}
            className="flex flex-col items-center justify-center rounded-2xl border border-white/10 bg-slate-950/60 p-12 text-center backdrop-blur-xl"
        >
            <div className="relative">
                <div className="grid h-16 w-16 place-items-center rounded-2xl border border-[#FF9FFC]/30 bg-[#FF9FFC]/10 shadow-[0_0_30px_rgba(255,159,252,0.2)]">
                    <HeartPulse className="h-8 w-8 text-[#FF9FFC] animate-pulse" />
                </div>
            </div>

            <h3 className="mt-6 text-lg font-bold text-white">Auditing Repository Quality</h3>
            <p className="mt-1 text-xs text-slate-400">Evaluating static heuristics & invoking Gemini AI</p>

            <div className="mt-8 w-full max-w-md space-y-2.5 text-left">
                {steps.map((step, idx) => {
                    const isDone = idx < activeStep;
                    const isCurrent = idx === activeStep;

                    return (
                        <div
                            key={step}
                            className={`flex items-center gap-3 rounded-xl border px-3.5 py-2.5 text-xs transition-all ${
                                isCurrent
                                    ? 'border-[#FF9FFC]/40 bg-[#FF9FFC]/10 text-white font-medium shadow-[0_0_15px_rgba(255,159,252,0.1)]'
                                    : isDone
                                    ? 'border-emerald-500/20 bg-emerald-500/5 text-slate-300'
                                    : 'border-white/5 bg-white/2 text-slate-600'
                            }`}
                        >
                            {isDone ? (
                                <CheckCircle2 className="h-4 w-4 text-emerald-400 shrink-0" />
                            ) : isCurrent ? (
                                <RefreshCw className="h-4 w-4 text-[#FF9FFC] animate-spin shrink-0" />
                            ) : (
                                <div className="h-2 w-2 rounded-full bg-slate-700 mx-1 shrink-0" />
                            )}
                            <span className="truncate">{step}</span>
                        </div>
                    );
                })}
            </div>
        </motion.div>
    );
}

/* ─── History Drawer / Slide-over Modal ─── */
function HistoryDrawer({ isOpen, onClose, history, onSelectRepo, onDeleteItem }) {
    const [searchQuery, setSearchQuery] = useState('');

    const filtered = useMemo(() => {
        if (!searchQuery.trim()) return history;
        const q = searchQuery.toLowerCase();
        return history.filter(item =>
            (item.repoName && item.repoName.toLowerCase().includes(q)) ||
            (item.repoUrl && item.repoUrl.toLowerCase().includes(q))
        );
    }, [history, searchQuery]);

    if (!isOpen) return null;

    return (
        <AnimatePresence>
            <div className="fixed inset-0 z-50 flex justify-end">
                {/* Backdrop */}
                <motion.div
                    initial={{ opacity: 0 }}
                    animate={{ opacity: 1 }}
                    exit={{ opacity: 0 }}
                    onClick={onClose}
                    className="fixed inset-0 bg-black/70 backdrop-blur-sm"
                />

                {/* Drawer Panel */}
                <motion.div
                    initial={{ x: '100%' }}
                    animate={{ x: 0 }}
                    exit={{ x: '100%' }}
                    transition={{ type: 'spring', damping: 28, stiffness: 280 }}
                    className="relative z-50 flex h-full w-full max-w-md flex-col border-l border-white/10 bg-slate-950 p-6 shadow-2xl overflow-hidden"
                >
                    {/* Header */}
                    <div className="flex items-center justify-between border-b border-white/10 pb-4">
                        <div className="flex items-center gap-2.5">
                            <div className="grid h-8 w-8 place-items-center rounded-xl bg-[#FF9FFC]/10 border border-[#FF9FFC]/20">
                                <History className="h-4 w-4 text-[#FF9FFC]" />
                            </div>
                            <div>
                                <h3 className="text-base font-bold text-white">Quality Audit History</h3>
                                <p className="text-xs text-slate-400">{history.length} repositories analyzed</p>
                            </div>
                        </div>
                        <button
                            onClick={onClose}
                            className="rounded-lg p-1.5 text-slate-400 hover:bg-white/5 hover:text-white transition-colors"
                        >
                            <X className="h-5 w-5" />
                        </button>
                    </div>

                    {/* Search bar */}
                    <div className="relative mt-4">
                        <Search className="absolute left-3 top-1/2 h-3.5 w-3.5 -translate-y-1/2 text-slate-500" />
                        <input
                            type="text"
                            value={searchQuery}
                            onChange={e => setSearchQuery(e.target.value)}
                            placeholder="Filter analyzed repositories..."
                            className="w-full rounded-xl border border-white/10 bg-white/5 py-2 pl-9 pr-8 text-xs text-white placeholder:text-slate-500 focus:border-[#FF9FFC]/50 focus:outline-none focus:ring-1 focus:ring-[#FF9FFC]/30"
                        />
                        {searchQuery && (
                            <button
                                onClick={() => setSearchQuery('')}
                                className="absolute right-2.5 top-1/2 -translate-y-1/2 text-slate-500 hover:text-slate-300"
                            >
                                <X className="h-3 w-3" />
                            </button>
                        )}
                    </div>

                    {/* List */}
                    <div className="mt-4 flex-1 overflow-y-auto space-y-2.5 pr-1 custom-scrollbar">
                        {filtered.length === 0 ? (
                            <div className="py-12 text-center text-xs text-slate-500">
                                {searchQuery ? 'No matching repositories found.' : 'No audit history available yet.'}
                            </div>
                        ) : (
                            filtered.map(item => {
                                const { text } = getScoreColor(item.overallScore);

                                return (
                                    <div
                                        key={item._id || item.repoUrl}
                                        className="group relative flex items-center justify-between rounded-xl border border-white/8 bg-white/3 p-3 transition-all hover:bg-white/8 hover:border-white/15"
                                    >
                                        <div
                                            onClick={() => {
                                                onSelectRepo(item.repoUrl);
                                                onClose();
                                            }}
                                            className="flex items-center gap-3 min-w-0 flex-1 cursor-pointer"
                                        >
                                            {item.githubMeta?.ownerAvatar ? (
                                                <img
                                                    src={item.githubMeta.ownerAvatar}
                                                    alt={item.repoName}
                                                    className="h-9 w-9 rounded-xl border border-white/10 object-cover shrink-0"
                                                />
                                            ) : (
                                                <div className="grid h-9 w-9 place-items-center rounded-xl border border-white/10 bg-white/5 shrink-0">
                                                    <GitBranch className="h-4 w-4 text-[#FF9FFC]" />
                                                </div>
                                            )}

                                            <div className="min-w-0 flex-1">
                                                <div className="flex items-center gap-2">
                                                    <p className="text-xs font-semibold text-white group-hover:text-[#FF9FFC] transition-colors truncate">
                                                        {item.repoName}
                                                    </p>
                                                    {item.githubMeta?.stars != null && (
                                                        <span className="flex items-center gap-0.5 text-[10px] text-amber-400 font-mono shrink-0">
                                                            <Star className="h-3 w-3 fill-amber-400/20" />
                                                            {formatNum(item.githubMeta.stars)}
                                                        </span>
                                                    )}
                                                </div>

                                                <div className="flex items-center gap-2 text-[10px] text-slate-500 mt-1">
                                                    <span className="font-mono">{formatDate(item.analyzedAt || item.updatedAt)}</span>
                                                    <span>&middot;</span>
                                                    <span className="text-slate-400">{item.totalFiles || 0} files</span>
                                                </div>
                                            </div>
                                        </div>

                                        <div className="flex items-center gap-2 ml-3">
                                            <div
                                                onClick={() => {
                                                    onSelectRepo(item.repoUrl);
                                                    onClose();
                                                }}
                                                className="cursor-pointer text-right"
                                            >
                                                <span className={`text-sm font-bold font-mono ${text}`}>
                                                    {item.overallScore}
                                                </span>
                                                <span className="ml-1 rounded bg-white/5 px-1.5 py-0.5 text-[10px] font-bold text-white font-mono">
                                                    {item.grade}
                                                </span>
                                            </div>

                                            {onDeleteItem && item._id && (
                                                <button
                                                    onClick={(e) => {
                                                        e.stopPropagation();
                                                        onDeleteItem(item._id);
                                                    }}
                                                    title="Delete from history"
                                                    className="rounded-lg p-1.5 text-slate-500 hover:bg-rose-500/10 hover:text-rose-400 transition-colors"
                                                >
                                                    <Trash2 className="h-3.5 w-3.5" />
                                                </button>
                                            )}
                                        </div>
                                    </div>
                                );
                            })
                        )}
                    </div>
                </motion.div>
            </div>
        </AnimatePresence>
    );
}

/* ─── Main CodeQualityPage Component ─── */
function CodeQualityPage({ user }) {
    const { getToken } = useAuth();
    const [url, setUrl] = useState('');
    const [status, setStatus] = useState('idle'); // idle | loading | done | error
    const [result, setResult] = useState(null);
    const [errorMsg, setErrorMsg] = useState('');
    const [history, setHistory] = useState([]);
    const [isHistoryOpen, setIsHistoryOpen] = useState(false);
    const [activeTab, setActiveTab] = useState('all'); // all | pillars | roadmap | hotspots
    const [copied, setCopied] = useState(false);
    const inputRef = useRef(null);

    const fetchHistory = async () => {
        try {
            const token = await getToken();
            const res = await fetch(`${API_URL}/api/quality/history`, {
                headers: {
                    ...(token ? { Authorization: `Bearer ${token}` } : {})
                }
            });
            const data = await res.json();
            if (res.ok && data.success && Array.isArray(data.history)) {
                setHistory(data.history);
            }
        } catch {
            /* ignore history fetch error */
        }
    };

    useEffect(() => {
        fetchHistory();
    }, []);

    async function handleAudit(e, force = false, targetUrl = null) {
        if (e && e.preventDefault) e.preventDefault();
        const repoToAudit = targetUrl || url;
        const trimmed = repoToAudit.trim();
        if (!trimmed) return;

        setUrl(trimmed);
        setStatus('loading');
        setResult(null);
        setErrorMsg('');

        try {
            const token = await getToken();
            const res = await fetch(`${API_URL}/api/quality`, {
                method: 'POST',
                headers: {
                    'Content-Type': 'application/json',
                    ...(token ? { Authorization: `Bearer ${token}` } : {})
                },
                body: JSON.stringify({ repoUrl: trimmed, forceReanalyze: force })
            });

            const data = await res.json();

            if (!res.ok || !data.success) {
                throw new Error(data.error || 'Failed to analyze repository quality.');
            }

            setResult(data);
            setStatus('done');
            fetchHistory();
        } catch (err) {
            setErrorMsg(err.message || 'Something went wrong while auditing the repository.');
            setStatus('error');
        }
    }

    async function handleDeleteHistoryItem(id) {
        try {
            const token = await getToken();
            const res = await fetch(`${API_URL}/api/quality/history/${id}`, {
                method: 'DELETE',
                headers: {
                    ...(token ? { Authorization: `Bearer ${token}` } : {})
                }
            });
            if (res.ok) {
                setHistory(prev => prev.filter(item => item._id !== id));
            }
        } catch {
            /* ignore delete error */
        }
    }

    function handleCopyReport() {
        if (!result) return;
        const markdown = `# Quality Audit Report for ${result.repoName}
- **Overall Score**: ${result.overallScore}/100 (Grade: ${result.grade})
- **Technical Debt Index**: ${result.technicalDebtIndex || 'Moderate'}
- **Total Files**: ${result.totalFiles || 0}
- **Source Modules**: ${result.sourceFiles || 0}
- **Audit Date**: ${formatDate(result.analyzedAt)}

## AI Executive Insight
${result.aiReview?.overallInsight || 'N/A'}

## Pillars Evaluated
${result.pillars?.map(p => `- **${p.title}**: ${p.score}/100 — ${p.summary}`).join('\n')}

Generated with RepoXRay & Google Gemini AI.`;

        navigator.clipboard.writeText(markdown);
        setCopied(true);
        setTimeout(() => setCopied(false), 2000);
    }

    function handleClear() {
        setUrl('');
        setResult(null);
        setStatus('idle');
        setErrorMsg('');
        setTimeout(() => inputRef.current?.focus(), 50);
    }

    const EXAMPLES = [
        'https://github.com/facebook/react',
        'https://github.com/vercel/next.js',
        'https://github.com/tailwindlabs/tailwindcss',
    ];

    return (
        <DashboardLayout user={user}>
            <div className="relative z-10 space-y-8">
                {/* ── Page Header ── */}
                <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4">
                    <div>
                        <p className="font-mono text-[11px] font-semibold uppercase tracking-[0.2em] text-[#FF9FFC]">
                            Workspace / Code Quality
                        </p>
                        <h1 className="mt-2 text-2xl font-bold tracking-tight text-white flex items-center gap-2.5">
                            <HeartPulse className="h-6 w-6 text-[#FF9FFC]" />
                            Repository Quality &amp; AI Audit
                        </h1>
                        <p className="mt-1 text-sm text-slate-400 max-w-2xl">
                            Deterministic AST heuristics combined with Google Gemini contextual intelligence to gauge code health, tech debt, security, and refactoring priorities.
                        </p>
                    </div>

                    {/* History Button Trigger */}
                    <div className="flex items-center gap-2.5 self-start sm:self-auto">
                        <button
                            onClick={() => setIsHistoryOpen(true)}
                            className="flex items-center gap-2 rounded-xl border border-white/10 bg-white/5 px-4 py-2.5 text-xs font-semibold text-white transition-all hover:bg-white/10 hover:border-white/20 active:scale-95 shadow-sm"
                        >
                            <History className="h-4 w-4 text-[#FF9FFC]" />
                            Audit History
                            {history.length > 0 && (
                                <span className="rounded-full bg-[#FF9FFC]/20 px-2 py-0.5 text-[10px] font-mono font-bold text-[#FF9FFC]">
                                    {history.length}
                                </span>
                            )}
                        </button>
                    </div>
                </div>

                {/* ── URL Input Bar ── */}
                <form onSubmit={handleAudit} className="space-y-3">
                    <div className="flex flex-col gap-3 sm:flex-row">
                        <div className="relative flex-1">
                            <Search className="absolute left-3.5 top-1/2 h-4 w-4 -translate-y-1/2 text-slate-500 pointer-events-none" />
                            <input
                                ref={inputRef}
                                type="url"
                                value={url}
                                onChange={e => setUrl(e.target.value)}
                                placeholder="https://github.com/owner/repository"
                                disabled={status === 'loading'}
                                className="w-full rounded-xl border border-white/10 bg-white/5 py-3 pl-10 pr-10 text-sm text-white placeholder:text-slate-500 backdrop-blur-xl focus:border-[#FF9FFC]/50 focus:outline-none focus:ring-1 focus:ring-[#FF9FFC]/30 disabled:opacity-50 transition-all"
                            />
                            {url && (
                                <button
                                    type="button"
                                    onClick={handleClear}
                                    className="absolute right-3 top-1/2 -translate-y-1/2 text-slate-500 hover:text-slate-300 transition-colors"
                                >
                                    <X className="h-4 w-4" />
                                </button>
                            )}
                        </div>
                        <button
                            type="submit"
                            disabled={status === 'loading' || !url.trim()}
                            className="flex items-center justify-center gap-2 rounded-xl border border-[#FF9FFC]/40 bg-[#FF9FFC]/15 px-6 py-3 text-sm font-semibold text-[#FF9FFC] transition-all hover:bg-[#FF9FFC]/25 hover:border-[#FF9FFC]/60 disabled:cursor-not-allowed disabled:opacity-40 shadow-[0_0_20px_rgba(255,159,252,0.15)]"
                        >
                            <Zap className="h-4 w-4" />
                            {status === 'loading' ? 'Auditing…' : 'Run Quality Audit'}
                        </button>
                    </div>
                </form>

                {/* ── Main View States ── */}
                <AnimatePresence mode="wait">
                    {/* Loading */}
                    {status === 'loading' && <QualityLoadingView key="loading" />}

                    {/* Error */}
                    {status === 'error' && (
                        <motion.div
                            key="error"
                            initial={{ opacity: 0, y: 12 }}
                            animate={{ opacity: 1, y: 0 }}
                            exit={{ opacity: 0 }}
                            className="flex items-start gap-4 rounded-2xl border border-rose-500/20 bg-rose-500/5 p-5"
                        >
                            <AlertCircle className="mt-0.5 h-5 w-5 shrink-0 text-rose-400" />
                            <div>
                                <p className="font-semibold text-rose-300">Audit execution failed</p>
                                <p className="mt-0.5 text-sm text-rose-400/80">{errorMsg}</p>
                                <button
                                    onClick={handleClear}
                                    className="mt-3 text-xs font-medium text-rose-400 underline hover:text-rose-300"
                                >
                                    Try another repository URL
                                </button>
                            </div>
                        </motion.div>
                    )}

                    {/* Idle State */}
                    {status === 'idle' && (
                        <motion.div
                            key="idle"
                            initial={{ opacity: 0 }}
                            animate={{ opacity: 1 }}
                            exit={{ opacity: 0 }}
                            className="flex flex-col items-center justify-center gap-5 rounded-2xl border border-dashed border-white/10 py-14 text-center backdrop-blur-xl"
                        >
                            <div className="grid h-16 w-16 place-items-center rounded-2xl border border-white/10 bg-white/5 shadow-inner">
                                <Gauge className="h-8 w-8 text-[#FF9FFC]" />
                            </div>
                            <div>
                                <h3 className="text-base font-semibold text-slate-200">Enter a public repository to run a quality audit</h3>
                                <p className="mt-1 text-xs text-slate-400 max-w-md">
                                    Measures architectural cleanliness, test signals, security hygiene, and delivers Gemini AI refactoring roadmaps.
                                </p>
                            </div>

                            {/* Quick examples */}
                            <div className="flex flex-wrap justify-center gap-2 mt-1">
                                {EXAMPLES.map(eg => (
                                    <button
                                        key={eg}
                                        onClick={() => handleAudit(null, false, eg)}
                                        className="rounded-lg border border-white/8 bg-white/5 px-3 py-1.5 font-mono text-[10px] text-slate-400 transition-colors hover:bg-white/8 hover:text-white"
                                    >
                                        {eg.replace('https://github.com/', '')}
                                    </button>
                                ))}
                            </div>

                            {/* Recently Audited Repositories on Idle Screen */}
                            {history.length > 0 && (
                                <div className="w-full max-w-3xl space-y-3 text-left mt-8 pt-6 border-t border-white/5">
                                    <div className="flex items-center justify-between">
                                        <div className="flex items-center gap-2">
                                            <Clock className="h-4 w-4 text-[#FF9FFC]" />
                                            <span className="text-xs font-semibold uppercase tracking-wider text-slate-300 font-mono">
                                                Recently Audited Repositories
                                            </span>
                                        </div>
                                        <button
                                            onClick={() => setIsHistoryOpen(true)}
                                            className="text-xs text-[#FF9FFC] hover:underline"
                                        >
                                            View All ({history.length}) &rarr;
                                        </button>
                                    </div>
                                    <div className="grid grid-cols-1 gap-2.5 sm:grid-cols-2">
                                        {history.slice(0, 6).map(item => {
                                            const { text } = getScoreColor(item.overallScore);

                                            return (
                                                <div
                                                    key={item._id || item.repoUrl}
                                                    onClick={() => handleAudit(null, false, item.repoUrl)}
                                                    className="flex items-center justify-between rounded-xl border border-white/8 bg-white/3 p-3 transition-all hover:bg-white/8 hover:border-white/15 cursor-pointer group"
                                                >
                                                    <div className="flex items-center gap-3 min-w-0 flex-1">
                                                        {item.githubMeta?.ownerAvatar ? (
                                                            <img
                                                                src={item.githubMeta.ownerAvatar}
                                                                alt={item.repoName}
                                                                className="h-8 w-8 rounded-lg border border-white/10 object-cover shrink-0"
                                                            />
                                                        ) : (
                                                            <div className="grid h-8 w-8 place-items-center rounded-lg border border-white/10 bg-white/5 shrink-0">
                                                                <GitBranch className="h-4 w-4 text-[#FF9FFC]" />
                                                            </div>
                                                        )}
                                                        <div className="min-w-0 flex-1">
                                                            <p className="text-xs font-semibold text-white group-hover:text-[#FF9FFC] transition-colors truncate">
                                                                {item.repoName}
                                                            </p>
                                                            <p className="text-[10px] text-slate-500 font-mono mt-0.5">
                                                                {formatDate(item.analyzedAt || item.updatedAt)}
                                                            </p>
                                                        </div>
                                                    </div>
                                                    <div className="flex items-center gap-2">
                                                        <span className={`rounded-md border border-white/10 bg-white/5 px-2 py-0.5 text-xs font-bold font-mono ${text}`}>
                                                            {item.overallScore} ({item.grade})
                                                        </span>
                                                        <ArrowUpRight className="h-3.5 w-3.5 text-slate-600 group-hover:text-slate-300 transition-colors" />
                                                    </div>
                                                </div>
                                            );
                                        })}
                                    </div>
                                </div>
                            )}
                        </motion.div>
                    )}

                    {/* Results Dashboard */}
                    {status === 'done' && result && (
                        <motion.div
                            key="results"
                            initial={{ opacity: 0, y: 16 }}
                            animate={{ opacity: 1, y: 0 }}
                            transition={{ duration: 0.45 }}
                            className="space-y-6"
                        >
                            {/* Cache Banner */}
                            {result.fromCache && (
                                <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-3 rounded-2xl border border-emerald-500/30 bg-emerald-500/10 p-4 backdrop-blur-xl">
                                    <div className="flex items-center gap-3">
                                        <div className="grid h-8 w-8 place-items-center rounded-xl bg-emerald-500/20 border border-emerald-500/30 shrink-0">
                                            <CheckCircle2 className="h-4 w-4 text-emerald-400" />
                                        </div>
                                        <div>
                                            <p className="text-xs font-bold uppercase tracking-wider text-emerald-400 font-mono">
                                                Loaded from Database Cache
                                            </p>
                                            <p className="text-xs text-slate-300 mt-0.5">
                                                Audit was already completed and saved {result.analyzedAt ? `on ${formatDate(result.analyzedAt)}` : ''}.
                                            </p>
                                        </div>
                                    </div>
                                    <button
                                        onClick={() => handleAudit(null, true, result.repoUrl)}
                                        className="flex items-center justify-center gap-2 rounded-xl border border-emerald-500/40 bg-emerald-500/20 px-4 py-2 text-xs font-semibold text-emerald-200 transition-all hover:bg-emerald-500/30 active:scale-[0.98] shrink-0"
                                    >
                                        <RefreshCw className="h-3.5 w-3.5" />
                                        Re-audit Fresh
                                    </button>
                                </div>
                            )}

                            {/* Hero Score & Summary Card */}
                            <div className="grid gap-6 lg:grid-cols-3">
                                {/* Radial Gauge Card */}
                                <div className="flex flex-col items-center justify-center rounded-2xl border border-white/8 bg-slate-950/60 p-6 backdrop-blur-xl shadow-[0_8px_32px_rgba(0,0,0,0.37)]">
                                    <RadialScoreGauge score={result.overallScore} grade={result.grade} />
                                    <div className="mt-4 flex items-center gap-2">
                                        <DebtBadge level={result.technicalDebtIndex || 'Moderate'} />
                                    </div>
                                </div>

                                {/* Summary & Repo Info */}
                                <div className="flex flex-col justify-between rounded-2xl border border-white/8 bg-slate-950/60 p-6 backdrop-blur-xl lg:col-span-2 shadow-[0_8px_32px_rgba(0,0,0,0.37)]">
                                    <div>
                                        <div className="flex items-center justify-between gap-3 flex-wrap">
                                            <div className="flex items-center gap-3">
                                                {result.githubMeta?.ownerAvatar && (
                                                    <img
                                                        src={result.githubMeta.ownerAvatar}
                                                        alt={result.repoName}
                                                        className="h-10 w-10 rounded-xl border border-white/10 object-cover"
                                                    />
                                                )}
                                                <div>
                                                    <div className="flex items-center gap-2">
                                                        <h2 className="text-xl font-bold text-white tracking-tight">{result.repoName}</h2>
                                                        {result.githubMeta?.stars != null && (
                                                            <span className="flex items-center gap-1 text-xs text-amber-400 font-mono">
                                                                <Star className="h-3.5 w-3.5 fill-amber-400/20" />
                                                                {formatNum(result.githubMeta.stars)}
                                                            </span>
                                                        )}
                                                    </div>
                                                    <p className="text-xs text-slate-400 font-mono mt-0.5">{result.repoUrl}</p>
                                                </div>
                                            </div>

                                            <div className="flex items-center gap-2">
                                                <button
                                                    onClick={handleCopyReport}
                                                    className="flex items-center gap-1.5 rounded-xl border border-white/10 bg-white/5 px-3 py-1.5 text-xs font-medium text-slate-300 hover:bg-white/10 hover:text-white transition-all"
                                                >
                                                    {copied ? <Check className="h-3.5 w-3.5 text-emerald-400" /> : <Copy className="h-3.5 w-3.5" />}
                                                    {copied ? 'Copied' : 'Share Report'}
                                                </button>
                                                <a
                                                    href={result.repoUrl}
                                                    target="_blank"
                                                    rel="noopener noreferrer"
                                                    className="flex items-center gap-1.5 rounded-xl border border-white/10 bg-white/5 px-3 py-1.5 text-xs font-medium text-slate-300 hover:bg-white/10 hover:text-white transition-all"
                                                >
                                                    View GitHub
                                                    <ExternalLink className="h-3.5 w-3.5" />
                                                </a>
                                            </div>
                                        </div>

                                        <p className="mt-4 text-sm leading-relaxed text-slate-300">
                                            {result.aiReview?.overallInsight ||
                                                `Repository evaluated with a score of ${result.overallScore}/100 across 6 quality dimensions.`}
                                        </p>
                                    </div>

                                    <div className="mt-6 flex flex-wrap items-center gap-4 border-t border-white/5 pt-4 text-xs text-slate-400 font-mono">
                                        <div>
                                            <span className="text-slate-500">Total Files:</span>{' '}
                                            <span className="font-semibold text-white">{result.totalFiles || 0}</span>
                                        </div>
                                        <div>
                                            <span className="text-slate-500">Source Modules:</span>{' '}
                                            <span className="font-semibold text-white">{result.sourceFiles || 0}</span>
                                        </div>
                                        <div>
                                            <span className="text-slate-500">Audited:</span>{' '}
                                            <span className="font-semibold text-white">{formatDate(result.analyzedAt)}</span>
                                        </div>
                                        {result.aiReview?.architecturalSummary && (
                                            <div className="w-full text-slate-400 italic font-sans">
                                                Architecture: {result.aiReview.architecturalSummary}
                                            </div>
                                        )}
                                    </div>
                                </div>
                            </div>

                            {/* View Mode Tabs */}
                            <div className="flex items-center gap-2 border-b border-white/8 pb-3 overflow-x-auto">
                                {[
                                    { id: 'all', label: 'All Quality Modules' },
                                    { id: 'pillars', label: 'Quality Pillars (6)' },
                                    { id: 'roadmap', label: 'AI Roadmap & Risks' },
                                    { id: 'hotspots', label: `Hotspots (${result.hotspots?.length || 0})` }
                                ].map(tab => (
                                    <button
                                        key={tab.id}
                                        onClick={() => setActiveTab(tab.id)}
                                        className={`rounded-xl px-4 py-2 text-xs font-semibold transition-all shrink-0 ${
                                            activeTab === tab.id
                                                ? 'bg-[#FF9FFC]/15 border border-[#FF9FFC]/30 text-[#FF9FFC]'
                                                : 'text-slate-400 hover:text-white hover:bg-white/5'
                                        }`}
                                    >
                                        {tab.label}
                                    </button>
                                ))}
                            </div>

                            {/* 6 Pillars Scorecards Grid */}
                            {(activeTab === 'all' || activeTab === 'pillars') && (
                                <div>
                                    <div className="mb-4 flex items-center justify-between">
                                        <h2 className="text-base font-bold text-white flex items-center gap-2">
                                            <Layers className="h-4 w-4 text-[#FF9FFC]" />
                                            Quality Pillars &amp; Checks
                                        </h2>
                                        <span className="text-xs text-slate-500">Click any card to inspect itemized checks</span>
                                    </div>

                                    <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
                                        {result.pillars?.map(pillar => (
                                            <PillarCard key={pillar.id} pillar={pillar} />
                                        ))}
                                    </div>
                                </div>
                            )}

                            {/* Gemini AI Intelligence: Strengths & Critical Risks */}
                            {(activeTab === 'all' || activeTab === 'roadmap') && result.aiReview && (
                                <div className="space-y-6">
                                    <div className="grid gap-6 lg:grid-cols-2">
                                        {/* Strengths */}
                                        <div className="rounded-2xl border border-white/8 bg-slate-950/60 p-6 backdrop-blur-xl">
                                            <div className="flex items-center gap-2.5 mb-4">
                                                <div className="grid h-7 w-7 place-items-center rounded-lg bg-emerald-500/10 border border-emerald-500/20">
                                                    <CheckCircle2 className="h-4 w-4 text-emerald-400" />
                                                </div>
                                                <h3 className="text-sm font-semibold text-white">Identified Strengths</h3>
                                            </div>

                                            <ul className="space-y-2.5">
                                                {result.aiReview.strengths?.map((strength, idx) => (
                                                    <li key={idx} className="flex items-start gap-2.5 text-xs text-slate-300 leading-relaxed">
                                                        <span className="mt-1 h-1.5 w-1.5 rounded-full bg-emerald-400 shrink-0" />
                                                        {strength}
                                                    </li>
                                                ))}
                                            </ul>
                                        </div>

                                        {/* Critical Risks */}
                                        <div className="rounded-2xl border border-white/8 bg-slate-950/60 p-6 backdrop-blur-xl">
                                            <div className="flex items-center gap-2.5 mb-4">
                                                <div className="grid h-7 w-7 place-items-center rounded-lg bg-rose-500/10 border border-rose-500/20">
                                                    <AlertTriangle className="h-4 w-4 text-rose-400" />
                                                </div>
                                                <h3 className="text-sm font-semibold text-white">Maintenance Risks &amp; Bottlenecks</h3>
                                            </div>

                                            <ul className="space-y-2.5">
                                                {result.aiReview.criticalRisks?.map((risk, idx) => (
                                                    <li key={idx} className="flex items-start gap-2.5 text-xs text-rose-300/90 leading-relaxed">
                                                        <span className="mt-1 h-1.5 w-1.5 rounded-full bg-rose-400 shrink-0" />
                                                        {risk}
                                                    </li>
                                                ))}
                                            </ul>
                                        </div>
                                    </div>

                                    {/* Actionable Refactoring Roadmap (Gemini) */}
                                    {result.aiReview.actionableRefactorings?.length > 0 && (
                                        <div className="rounded-2xl border border-white/8 bg-slate-950/60 p-6 backdrop-blur-xl">
                                            <div className="flex items-center justify-between mb-5 flex-wrap gap-2">
                                                <div className="flex items-center gap-2.5">
                                                    <div className="grid h-7 w-7 place-items-center rounded-lg bg-[#FF9FFC]/10 border border-[#FF9FFC]/20">
                                                        <Sparkles className="h-4 w-4 text-[#FF9FFC]" />
                                                    </div>
                                                    <div>
                                                        <h3 className="text-sm font-semibold text-white">Actionable Refactoring Roadmap</h3>
                                                        <p className="text-[11px] text-slate-400">AI-prioritized refactoring tasks to eliminate technical debt</p>
                                                    </div>
                                                </div>
                                                <span className="rounded-full border border-white/10 bg-white/5 px-2.5 py-0.5 text-[10px] font-semibold text-slate-400">
                                                    Gemini AI
                                                </span>
                                            </div>

                                            <div className="grid gap-3.5 sm:grid-cols-3">
                                                {result.aiReview.actionableRefactorings.map((item, idx) => {
                                                    const impactColor = item.impact === 'High' ? 'text-rose-400 bg-rose-500/10 border-rose-500/20' : 'text-amber-400 bg-amber-500/10 border-amber-500/20';
                                                    const effortColor = item.effort === 'Low' ? 'text-emerald-400 bg-emerald-500/10 border-emerald-500/20' : 'text-[#A6C8FF] bg-[#A6C8FF]/10 border-[#A6C8FF]/20';

                                                    return (
                                                        <div key={idx} className="flex flex-col justify-between rounded-xl border border-white/5 bg-white/3 p-4 transition-all hover:border-white/15">
                                                            <div>
                                                                <div className="flex items-center justify-between gap-2 mb-2">
                                                                    <span className="text-[10px] font-bold font-mono text-slate-500">#{idx + 1}</span>
                                                                    <div className="flex items-center gap-1.5">
                                                                        <span className={`rounded-md border px-1.5 py-0.5 text-[9px] font-semibold ${impactColor}`}>
                                                                            {item.impact} Impact
                                                                        </span>
                                                                        <span className={`rounded-md border px-1.5 py-0.5 text-[9px] font-semibold ${effortColor}`}>
                                                                            {item.effort} Effort
                                                                        </span>
                                                                    </div>
                                                                </div>
                                                                <h4 className="text-xs font-semibold text-white mb-1.5">{item.title}</h4>
                                                                <p className="text-[11px] text-slate-400 leading-relaxed">{item.description}</p>
                                                            </div>
                                                        </div>
                                                    );
                                                })}
                                            </div>
                                        </div>
                                    )}
                                </div>
                            )}

                            {/* Hotspots / Monolithic Files Table */}
                            {(activeTab === 'all' || activeTab === 'hotspots') && result.hotspots?.length > 0 && (
                                <div className="rounded-2xl border border-white/8 bg-slate-950/60 p-6 backdrop-blur-xl">
                                    <div className="flex items-center gap-2.5 mb-4">
                                        <div className="grid h-7 w-7 place-items-center rounded-lg bg-amber-500/10 border border-amber-500/20">
                                            <FileCode2 className="h-4 w-4 text-amber-400" />
                                        </div>
                                        <div>
                                            <h3 className="text-sm font-semibold text-white">Monolithic File Hotspots (&gt;350 LOC)</h3>
                                            <p className="text-[11px] text-slate-400">Large files that should be broken down into focused modules</p>
                                        </div>
                                    </div>

                                    <div className="overflow-x-auto">
                                        <table className="w-full text-left text-xs">
                                            <thead>
                                                <tr className="border-b border-white/10 text-slate-500">
                                                    <th className="pb-2 font-medium">File Path</th>
                                                    <th className="pb-2 font-medium">Lines</th>
                                                    <th className="pb-2 font-medium">Analysis Note</th>
                                                </tr>
                                            </thead>
                                            <tbody className="divide-y divide-white/5">
                                                {result.hotspots.map((h, i) => (
                                                    <tr key={i} className="hover:bg-white/3 transition-colors">
                                                        <td className="py-2.5 font-mono text-slate-300 truncate max-w-xs">{h.filePath}</td>
                                                        <td className="py-2.5 font-mono font-bold text-amber-400">{h.lines}</td>
                                                        <td className="py-2.5 text-slate-400">{h.reason}</td>
                                                    </tr>
                                                ))}
                                            </tbody>
                                        </table>
                                    </div>
                                </div>
                            )}
                        </motion.div>
                    )}
                </AnimatePresence>

                {/* ── Slide-over History Drawer ── */}
                <HistoryDrawer
                    isOpen={isHistoryOpen}
                    onClose={() => setIsHistoryOpen(false)}
                    history={history}
                    onSelectRepo={(targetUrl) => handleAudit(null, false, targetUrl)}
                    onDeleteItem={handleDeleteHistoryItem}
                />
            </div>
        </DashboardLayout>
    );
}

export default CodeQualityPage;
