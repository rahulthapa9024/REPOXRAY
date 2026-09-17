import { useState, useRef, useEffect } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { useAuth } from '@clerk/clerk-react';
import {
    ScanLine, GitBranch, Star, GitFork, AlertCircle, Globe,
    Calendar, FileCode, Layers, Sparkles, ArrowUpRight, Search,
    Users, Zap, BookOpen, Target, X,
    Eye, GitCommit, Tag, Cpu, BarChart2, CheckCircle2,
    Code2, Lightbulb, ExternalLink, ScrollText, Maximize2,
    ChevronRight, ChevronDown, Folder, FolderOpen, FolderTree, Copy, Check,
    History, RefreshCw, Clock,
} from 'lucide-react';
import DashboardLayout from '../components/DashboardLayout';
import ReactMarkdown from 'react-markdown';
import remarkGfm from 'remark-gfm';

const API_URL = import.meta.env.VITE_API_URL || 'http://localhost:3000';

/* ─── tiny helpers ─── */
function formatDate(iso) {
    if (!iso) return '—';
    return new Date(iso).toLocaleDateString('en-US', { year: 'numeric', month: 'short', day: 'numeric' });
}
function formatSize(kb) {
    if (kb < 1024) return `${kb} KB`;
    return `${(kb / 1024).toFixed(1)} MB`;
}
function formatNum(n) {
    if (n == null) return '—';
    if (n >= 1_000_000) return `${(n / 1_000_000).toFixed(1)}M`;
    if (n >= 1_000) return `${(n / 1_000).toFixed(1)}k`;
    return n.toLocaleString();
}

/* ─── StatBadge ─── */
function StatBadge({ icon: Icon, label, value, color = 'text-slate-300', href }) {
    const inner = (
        <div className="flex items-center gap-2 rounded-xl border border-white/8 bg-white/5 px-4 py-2.5 transition-colors hover:bg-white/8">
            <Icon className={`h-4 w-4 shrink-0 ${color}`} />
            <div>
                <p className="text-xs text-slate-500">{label}</p>
                <p className="text-sm font-semibold text-white">{value}</p>
            </div>
        </div>
    );
    if (href) return <a href={href} target="_blank" rel="noopener noreferrer">{inner}</a>;
    return inner;
}

/* ─── SectionCard ─── */
function SectionCard({ title, icon: Icon, accentColor = '#A6C8FF', badge, children }) {
    return (
        <div className="rounded-2xl border border-white/8 bg-slate-950/60 backdrop-blur-xl overflow-hidden">
            <div className="flex items-center gap-2.5 border-b border-white/8 bg-white/5 px-5 py-4">
                <div
                    className="grid h-7 w-7 place-items-center rounded-lg bg-white/5 border border-white/10"
                    style={{ boxShadow: `0 0 12px ${accentColor}22` }}
                >
                    <Icon className="h-4 w-4" style={{ color: accentColor }} />
                </div>
                <span className="text-sm font-semibold text-white flex-1">{title}</span>
                {badge && (
                    <span className="rounded-full border border-white/10 bg-white/5 px-2 py-0.5 text-[10px] font-semibold text-slate-400">
                        {badge}
                    </span>
                )}
            </div>
            <div className="p-5">{children}</div>
        </div>
    );
}

/* ─── LanguageBar ─── */
function LanguageBar({ stats }) {
    const COLORS = ['#A6C8FF', '#818cf8', '#FF9FFC', '#34d399', '#fbbf24', '#f87171', '#60a5fa', '#a78bfa'];
    return (
        <div className="space-y-3">
            <div className="flex h-2.5 w-full overflow-hidden rounded-full">
                {stats.map((s, i) => (
                    <div
                        key={s.lang}
                        className="h-full transition-all"
                        style={{ width: `${s.percent}%`, background: COLORS[i % COLORS.length] }}
                        title={`${s.lang}: ${s.percent}%`}
                    />
                ))}
            </div>
            <div className="flex flex-wrap gap-x-4 gap-y-2">
                {stats.slice(0, 8).map((s, i) => (
                    <div key={s.lang} className="flex items-center gap-1.5">
                        <span className="h-2.5 w-2.5 rounded-full flex-shrink-0" style={{ background: COLORS[i % COLORS.length] }} />
                        <span className="text-xs text-slate-400">{s.lang}</span>
                        <span className="text-xs font-medium text-slate-300">{s.percent}%</span>
                    </div>
                ))}
            </div>
        </div>
    );
}

/* ─── AISummaryCard ─── */
function AISummaryCard({ ai }) {
    return (
        <SectionCard title="AI Repository Summary" icon={Sparkles} accentColor="#FF9FFC" badge="Gemini AI via README.md">
            <div className="space-y-5">
                {ai.summary && (
                    <div>
                        <p className="mb-1.5 font-mono text-[10px] font-semibold tracking-widest text-[#FF9FFC] uppercase">Overview</p>
                        <p className="text-sm leading-relaxed text-slate-300">{ai.summary}</p>
                    </div>
                )}
                {ai.purpose && (
                    <div className="flex items-start gap-3 rounded-xl border border-white/8 bg-white/5 p-3">
                        <Target className="mt-0.5 h-4 w-4 shrink-0 text-[#FF9FFC]" />
                        <div>
                            <p className="text-[10px] font-semibold uppercase tracking-wider text-slate-500 mb-0.5">Problem Solved</p>
                            <p className="text-sm text-slate-300">{ai.purpose}</p>
                        </div>
                    </div>
                )}
                {ai.keyFeatures?.length > 0 && (
                    <div>
                        <p className="mb-2 font-mono text-[10px] font-semibold tracking-widest text-[#FF9FFC] uppercase">Key Features</p>
                        <ul className="space-y-1.5">
                            {ai.keyFeatures.map((f, i) => (
                                <li key={i} className="flex items-start gap-2 text-sm text-slate-300">
                                    <Zap className="mt-0.5 h-3.5 w-3.5 shrink-0 text-[#FF9FFC]" />
                                    {f}
                                </li>
                            ))}
                        </ul>
                    </div>
                )}
                {ai.gettingStarted && (
                    <div>
                        <p className="mb-1.5 font-mono text-[10px] font-semibold tracking-widest text-[#FF9FFC] uppercase">Getting Started</p>
                        <p className="text-sm leading-relaxed text-slate-400">{ai.gettingStarted}</p>
                    </div>
                )}
                {ai.targetAudience && (
                    <div className="flex items-start gap-3 rounded-xl border border-white/8 bg-white/5 p-3">
                        <Users className="mt-0.5 h-4 w-4 shrink-0 text-slate-400" />
                        <div>
                            <p className="text-[10px] font-semibold uppercase tracking-wider text-slate-500 mb-0.5">Target Audience</p>
                            <p className="text-sm text-slate-300">{ai.targetAudience}</p>
                        </div>
                    </div>
                )}
            </div>
        </SectionCard>
    );
}

/* ─── CodeInsightsCard ─── */
const COMPLEXITY_CONFIG = {
    Low: { color: '#34d399', label: 'Low Complexity', bg: 'bg-emerald-500/10 border-emerald-500/20' },
    Medium: { color: '#fbbf24', label: 'Medium Complexity', bg: 'bg-amber-500/10 border-amber-500/20' },
    High: { color: '#f87171', label: 'High Complexity', bg: 'bg-rose-500/10 border-rose-500/20' },
};

function CodeInsightsCard({ insights }) {
    const complexity = COMPLEXITY_CONFIG[insights.complexityLevel] || COMPLEXITY_CONFIG['Medium'];
    return (
        <SectionCard title="Code Insights" icon={Cpu} accentColor="#A6C8FF">
            <div className="space-y-5">
                {/* Architecture + Complexity */}
                <div className="grid grid-cols-1 gap-3 sm:grid-cols-2">
                    {insights.architectureType && (
                        <div className="flex items-start gap-3 rounded-xl border border-white/8 bg-white/5 p-3">
                            <Code2 className="mt-0.5 h-4 w-4 shrink-0 text-[#A6C8FF]" />
                            <div>
                                <p className="text-[10px] font-semibold uppercase tracking-wider text-slate-500 mb-0.5">Architecture</p>
                                <p className="text-sm font-medium text-slate-200">{insights.architectureType}</p>
                            </div>
                        </div>
                    )}
                    {insights.complexityLevel && (
                        <div className={`flex items-start gap-3 rounded-xl border p-3 ${complexity.bg}`}>
                            <BarChart2 className="mt-0.5 h-4 w-4 shrink-0" style={{ color: complexity.color }} />
                            <div>
                                <p className="text-[10px] font-semibold uppercase tracking-wider text-slate-500 mb-0.5">Complexity</p>
                                <p className="text-sm font-medium" style={{ color: complexity.color }}>{complexity.label}</p>
                                {insights.complexityReason && (
                                    <p className="mt-0.5 text-xs text-slate-400">{insights.complexityReason}</p>
                                )}
                            </div>
                        </div>
                    )}
                </div>

                {/* Strengths */}
                {insights.strengths?.length > 0 && (
                    <div>
                        <p className="mb-2 font-mono text-[10px] font-semibold tracking-widest text-[#A6C8FF] uppercase">Strengths</p>
                        <ul className="space-y-1.5">
                            {insights.strengths.map((s, i) => (
                                <li key={i} className="flex items-start gap-2 text-sm text-slate-300">
                                    <CheckCircle2 className="mt-0.5 h-3.5 w-3.5 shrink-0 text-emerald-400" />
                                    {s}
                                </li>
                            ))}
                        </ul>
                    </div>
                )}

                {/* Use Cases */}
                {insights.useCases?.length > 0 && (
                    <div>
                        <p className="mb-2 font-mono text-[10px] font-semibold tracking-widest text-[#A6C8FF] uppercase">Ideal Use Cases</p>
                        <div className="flex flex-wrap gap-2">
                            {insights.useCases.map((uc, i) => (
                                <span key={i} className="rounded-full border border-[#A6C8FF]/20 bg-[#A6C8FF]/10 px-3 py-1 text-xs font-medium text-[#A6C8FF]">
                                    {uc}
                                </span>
                            ))}
                        </div>
                    </div>
                )}

                {/* Developer Note */}
                {insights.developerNote && (
                    <div className="flex items-start gap-3 rounded-xl border border-amber-500/20 bg-amber-500/5 p-3">
                        <Lightbulb className="mt-0.5 h-4 w-4 shrink-0 text-amber-400" />
                        <p className="text-sm text-slate-300">{insights.developerNote}</p>
                    </div>
                )}
            </div>
        </SectionCard>
    );
}

/* ─── ContributorsCard ─── */
function ContributorsCard({ contributors }) {
    const humans = contributors.filter(c => c.type !== 'Bot');
    return (
        <SectionCard
            title="Top Contributors"
            icon={Users}
            accentColor="#34d399"
            badge={`${humans.length} shown`}
        >
            <div className="space-y-2">
                {humans.map((c, i) => (
                    <motion.a
                        key={c.login}
                        href={c.profileUrl}
                        target="_blank"
                        rel="noopener noreferrer"
                        initial={{ opacity: 0, x: -8 }}
                        animate={{ opacity: 1, x: 0 }}
                        transition={{ delay: i * 0.05 }}
                        className="flex items-center gap-3 rounded-xl border border-white/5 bg-white/3 px-3 py-2.5 transition-all hover:bg-white/8 hover:border-white/10 group"
                    >
                        {/* Rank */}
                        <span className="w-5 text-center text-xs font-bold text-slate-600">
                            {i + 1}
                        </span>

                        {/* Avatar */}
                        <img
                            src={c.avatarUrl}
                            alt={c.login}
                            className="h-8 w-8 rounded-full border border-white/10 object-cover flex-shrink-0"
                            loading="lazy"
                        />

                        {/* Name */}
                        <span className="flex-1 text-sm font-medium text-slate-300 group-hover:text-white transition-colors truncate">
                            {c.login}
                        </span>

                        {/* Commit bar + count */}
                        <div className="flex items-center gap-2">
                            <div className="hidden sm:block w-20 h-1.5 rounded-full bg-white/5 overflow-hidden">
                                <div
                                    className="h-full rounded-full bg-[#34d399]/60"
                                    style={{ width: `${Math.min(100, (c.contributions / humans[0].contributions) * 100)}%` }}
                                />
                            </div>
                            <span className="text-xs font-mono text-slate-400 tabular-nums">
                                {formatNum(c.contributions)}
                            </span>
                            <GitCommit className="h-3 w-3 text-slate-600 hidden sm:block" />
                        </div>
                        <ExternalLink className="h-3.5 w-3.5 text-slate-600 group-hover:text-slate-400 transition-colors flex-shrink-0" />
                    </motion.a>
                ))}
            </div>
        </SectionCard>
    );
}

/* ─── ReleasesCard ─── */
function ReleasesCard({ releases }) {
    return (
        <SectionCard title="Recent Releases" icon={Tag} accentColor="#fbbf24" badge={releases.length}>
            <div className="space-y-2">
                {releases.map((r, i) => (
                    <a
                        key={r.tagName}
                        href={r.htmlUrl}
                        target="_blank"
                        rel="noopener noreferrer"
                        className="flex items-center justify-between rounded-xl border border-white/5 bg-white/3 px-3 py-2.5 transition-all hover:bg-white/8 hover:border-white/10 group"
                    >
                        <div className="flex items-center gap-2.5">
                            <div className={`h-2 w-2 rounded-full flex-shrink-0 ${i === 0 ? 'bg-emerald-400' : 'bg-slate-600'}`} />
                            <div>
                                <p className="text-sm font-medium text-slate-200 group-hover:text-white transition-colors">
                                    {r.name || r.tagName}
                                </p>
                                <p className="text-[10px] text-slate-500">{formatDate(r.publishedAt)}</p>
                            </div>
                        </div>
                        <div className="flex items-center gap-2">
                            {r.prerelease && (
                                <span className="rounded-full border border-amber-500/30 bg-amber-500/10 px-2 py-0.5 text-[10px] font-medium text-amber-400">
                                    pre-release
                                </span>
                            )}
                            {i === 0 && (
                                <span className="rounded-full border border-emerald-500/30 bg-emerald-500/10 px-2 py-0.5 text-[10px] font-medium text-emerald-400">
                                    latest
                                </span>
                            )}
                            <ArrowUpRight className="h-3.5 w-3.5 text-slate-600 group-hover:text-slate-300 transition-colors" />
                        </div>
                    </a>
                ))}
            </div>
        </SectionCard>
    );
}

/* ─── FileTreeCard Components ─── */

function getFileIcon(extension, name) {
    const ext = extension?.toLowerCase() || '';
    if (['.js', '.jsx', '.ts', '.tsx', '.py', '.java', '.go', '.rs', '.c', '.cpp', '.html', '.css', '.scss', '.vue', '.svelte'].includes(ext)) {
        return Code2;
    }
    if (['.json', '.yaml', '.yml', '.toml', '.xml'].includes(ext)) {
        return FileCode;
    }
    if (['.md', '.txt', '.rst', '.doc'].includes(ext) || name.toLowerCase().startsWith('readme')) {
        return ScrollText;
    }
    return FileCode;
}

function TreeNode({ node, level = 0, filterQuery = '', forceExpand = null }) {
    const [isOpen, setIsOpen] = useState(level < 1);

    useEffect(() => {
        if (forceExpand !== null) {
            setIsOpen(forceExpand);
        }
    }, [forceExpand]);

    useEffect(() => {
        if (filterQuery) {
            setIsOpen(true);
        }
    }, [filterQuery]);

    if (node.type === 'directory') {
        const hasMatchingChild = (n, q) => {
            if (!q) return true;
            const matchName = n.name.toLowerCase().includes(q.toLowerCase());
            if (matchName) return true;
            if (n.type === 'directory' && n.children) {
                return n.children.some(child => hasMatchingChild(child, q));
            }
            return false;
        };

        if (filterQuery && !hasMatchingChild(node, filterQuery)) {
            return null;
        }

        const childCount = node.children?.length || 0;

        return (
            <div className="select-none">
                <div
                    onClick={() => setIsOpen(!isOpen)}
                    className="flex items-center gap-2 rounded-lg px-2 py-1.5 text-xs text-slate-300 transition-colors hover:bg-white/5 cursor-pointer group"
                    style={{ paddingLeft: `${level * 16 + 8}px` }}
                >
                    <span className="text-slate-500 group-hover:text-slate-300">
                        {isOpen ? <ChevronDown className="h-3.5 w-3.5" /> : <ChevronRight className="h-3.5 w-3.5" />}
                    </span>
                    {isOpen ? (
                        <FolderOpen className="h-4 w-4 text-[#A6C8FF]" />
                    ) : (
                        <Folder className="h-4 w-4 text-[#A6C8FF]/70" />
                    )}
                    <span className="font-medium text-white group-hover:text-[#A6C8FF] transition-colors">{node.name}</span>
                    <span className="ml-auto rounded-full bg-white/5 px-2 py-0.5 text-[10px] text-slate-500 font-mono">
                        {childCount} {childCount === 1 ? 'item' : 'items'}
                    </span>
                </div>
                {isOpen && node.children && (
                    <div className="relative border-l border-white/5 ml-4 pl-1">
                        {node.children.map((child, idx) => (
                            <TreeNode
                                key={child.path || idx}
                                node={child}
                                level={level + 1}
                                filterQuery={filterQuery}
                                forceExpand={forceExpand}
                            />
                        ))}
                    </div>
                )}
            </div>
        );
    }

    if (filterQuery && !node.name.toLowerCase().includes(filterQuery.toLowerCase())) {
        return null;
    }

    const IconComponent = getFileIcon(node.extension, node.name);

    return (
        <div
            className="flex items-center justify-between rounded-lg px-2 py-1.5 text-xs text-slate-400 transition-colors hover:bg-white/5 hover:text-slate-200 group"
            style={{ paddingLeft: `${level * 16 + 24}px` }}
        >
            <div className="flex items-center gap-2 min-w-0">
                <IconComponent className="h-3.5 w-3.5 text-slate-500 group-hover:text-[#818cf8] shrink-0" />
                <span className="font-mono text-xs truncate group-hover:text-white transition-colors">{node.name}</span>
            </div>
            {node.size > 0 && (
                <span className="font-mono text-[10px] text-slate-600 group-hover:text-slate-400 shrink-0 ml-2">
                    {formatSize(Math.round(node.size / 1024))}
                </span>
            )}
        </div>
    );
}

function FileTreeCard({ fileTree, totalFiles }) {
    const [filterQuery, setFilterQuery] = useState('');
    const [forceExpand, setForceExpand] = useState(null);

    return (
        <SectionCard title="Repository File Structure" icon={FolderTree} accentColor="#5227FF" badge={`${totalFiles || 0} total files`}>
            <div className="space-y-4">
                {/* Search & Actions */}
                <div className="flex flex-col gap-2.5 sm:flex-row sm:items-center sm:justify-between">
                    <div className="relative flex-1">
                        <Search className="absolute left-3 top-1/2 h-3.5 w-3.5 -translate-y-1/2 text-slate-500 pointer-events-none" />
                        <input
                            type="text"
                            value={filterQuery}
                            onChange={(e) => setFilterQuery(e.target.value)}
                            placeholder="Filter files or folders..."
                            className="w-full rounded-xl border border-white/8 bg-white/5 py-1.5 pl-9 pr-8 text-xs text-white placeholder:text-slate-500 focus:border-[#5227FF]/50 focus:outline-none focus:ring-1 focus:ring-[#5227FF]/30 transition-all"
                        />
                        {filterQuery && (
                            <button
                                onClick={() => setFilterQuery('')}
                                className="absolute right-2.5 top-1/2 -translate-y-1/2 text-slate-500 hover:text-slate-300"
                            >
                                <X className="h-3 w-3" />
                            </button>
                        )}
                    </div>
                    <div className="flex items-center gap-2">
                        <button
                            onClick={() => setForceExpand(true)}
                            className="rounded-lg border border-white/8 bg-white/5 px-2.5 py-1.5 text-[11px] font-medium text-slate-400 hover:bg-white/10 hover:text-white transition-colors"
                        >
                            Expand All
                        </button>
                        <button
                            onClick={() => setForceExpand(false)}
                            className="rounded-lg border border-white/8 bg-white/5 px-2.5 py-1.5 text-[11px] font-medium text-slate-400 hover:bg-white/10 hover:text-white transition-colors"
                        >
                            Collapse All
                        </button>
                    </div>
                </div>

                {/* Tree Box */}
                <div className="max-h-[420px] overflow-y-auto rounded-xl border border-white/8 bg-[#090c12] p-3 space-y-0.5 custom-scrollbar">
                    {fileTree && fileTree.length > 0 ? (
                        fileTree.map((node, i) => (
                            <TreeNode
                                key={node.path || i}
                                node={node}
                                level={0}
                                filterQuery={filterQuery}
                                forceExpand={forceExpand}
                            />
                        ))
                    ) : (
                        <div className="p-6 text-center text-xs text-slate-500">
                            No file tree data available.
                        </div>
                    )}
                </div>
            </div>
        </SectionCard>
    );
}

/* ─── ReadmeCard (Inline Dropdown) ─── */
function ReadmeCard({ readme, repoName, repoUrl }) {
    const [isExpanded, setIsExpanded] = useState(false);
    const [copied, setCopied] = useState(false);

    const handleCopy = (e) => {
        e.stopPropagation();
        navigator.clipboard.writeText(readme);
        setCopied(true);
        setTimeout(() => setCopied(false), 2000);
    };

    const wordCount = readme ? readme.trim().split(/\s+/).length : 0;
    const readMin = Math.max(1, Math.round(wordCount / 200));
    const rawUrl = repoUrl
        ? repoUrl.replace('github.com', 'raw.githubusercontent.com') + '/HEAD/README.md'
        : null;

    return (
        <div className="rounded-2xl border border-white/8 bg-slate-950/60 backdrop-blur-xl overflow-hidden transition-all">
            {/* ── Dropdown Header ── */}
            <div
                onClick={() => setIsExpanded(!isExpanded)}
                className="flex items-center justify-between gap-3 border-b border-white/8 bg-white/5 px-5 py-4 cursor-pointer select-none hover:bg-white/8 transition-colors group"
            >
                <div className="flex items-center gap-3 min-w-0">
                    <div
                        className="grid h-7 w-7 place-items-center rounded-lg bg-white/5 border border-white/10 shrink-0"
                        style={{ boxShadow: '0 0 12px rgba(129, 140, 248, 0.22)' }}
                    >
                        <BookOpen className="h-4 w-4 text-[#818cf8]" />
                    </div>
                    <div className="min-w-0 flex items-center gap-2 flex-wrap">
                        <span className="text-sm font-semibold text-white">README.md</span>
                        <span className="rounded-full border border-white/10 bg-white/5 px-2 py-0.5 text-[10px] font-semibold text-slate-400">
                            {wordCount.toLocaleString()} words &middot; ~{readMin} min read
                        </span>
                    </div>
                </div>

                <div className="flex items-center gap-2 shrink-0">
                    <button
                        onClick={handleCopy}
                        className="hidden sm:flex items-center gap-1.5 rounded-lg border border-white/10 bg-white/5 px-2.5 py-1 text-xs font-medium text-slate-400 hover:bg-white/10 hover:text-white transition-colors"
                        title="Copy raw README"
                    >
                        {copied ? <Check className="h-3.5 w-3.5 text-emerald-400" /> : <Copy className="h-3.5 w-3.5" />}
                        {copied ? 'Copied' : 'Copy'}
                    </button>

                    {rawUrl && (
                        <a
                            href={rawUrl}
                            target="_blank"
                            rel="noopener noreferrer"
                            onClick={(e) => e.stopPropagation()}
                            className="hidden sm:flex items-center gap-1.5 rounded-lg border border-white/10 bg-white/5 px-2.5 py-1 text-xs font-medium text-slate-400 hover:bg-white/10 hover:text-white transition-colors"
                        >
                            <ScrollText className="h-3.5 w-3.5" />
                            Raw
                        </a>
                    )}

                    <div className="flex items-center gap-1 rounded-lg border border-[#818cf8]/30 bg-[#818cf8]/10 px-2.5 py-1 text-xs font-semibold text-[#818cf8] group-hover:bg-[#818cf8]/20 transition-all">
                        <span>{isExpanded ? 'Collapse' : 'Expand'}</span>
                        {isExpanded ? <ChevronDown className="h-4 w-4 rotate-180 transition-transform" /> : <ChevronDown className="h-4 w-4 transition-transform" />}
                    </div>
                </div>
            </div>

            {/* ── Dropdown Body ── */}
            <AnimatePresence initial={false}>
                {isExpanded ? (
                    <motion.div
                        key="readme-expanded"
                        initial={{ height: 0, opacity: 0 }}
                        animate={{ height: 'auto', opacity: 1 }}
                        exit={{ height: 0, opacity: 0 }}
                        transition={{ duration: 0.3, ease: 'easeInOut' }}
                        className="overflow-hidden"
                    >
                        <div className="p-6 sm:p-8 bg-[#090c12]/80 border-t border-white/5 max-h-[650px] overflow-y-auto custom-scrollbar">
                            <div className="prose prose-invert prose-sm sm:prose-base max-w-none
                                prose-headings:scroll-mt-6
                                prose-h1:text-2xl prose-h1:font-bold prose-h1:text-white prose-h1:border-b prose-h1:border-white/10 prose-h1:pb-3
                                prose-h2:text-xl prose-h2:font-semibold prose-h2:text-white prose-h2:border-b prose-h2:border-white/8 prose-h2:pb-2 prose-h2:mt-8
                                prose-h3:text-base prose-h3:font-semibold prose-h3:text-slate-200 prose-h3:mt-6
                                prose-h4:text-sm prose-h4:font-semibold prose-h4:text-slate-300
                                prose-p:text-slate-300 prose-p:leading-7
                                prose-a:text-[#818cf8] prose-a:font-medium prose-a:no-underline hover:prose-a:underline
                                prose-strong:text-white prose-strong:font-semibold
                                prose-em:text-slate-300
                                prose-ul:text-slate-300 prose-ol:text-slate-300
                                prose-li:text-slate-300 prose-li:my-1
                                prose-code:text-[#A6C8FF] prose-code:bg-[#A6C8FF]/8 prose-code:border prose-code:border-[#A6C8FF]/15 prose-code:px-1.5 prose-code:py-0.5 prose-code:rounded prose-code:text-[0.8em] prose-code:font-mono
                                prose-pre:bg-[#090c12] prose-pre:border prose-pre:border-white/10 prose-pre:rounded-xl prose-pre:shadow-lg
                                prose-blockquote:border-l-[3px] prose-blockquote:border-[#818cf8] prose-blockquote:bg-[#818cf8]/5 prose-blockquote:rounded-r-lg prose-blockquote:px-4 prose-blockquote:py-2 prose-blockquote:text-slate-400 prose-blockquote:not-italic
                                prose-table:border-collapse prose-table:w-full
                                prose-th:border prose-th:border-white/10 prose-th:bg-white/5 prose-th:px-4 prose-th:py-2 prose-th:text-left prose-th:text-slate-200
                                prose-td:border prose-td:border-white/8 prose-td:px-4 prose-td:py-2 prose-td:text-slate-300
                                prose-hr:border-white/10 prose-hr:my-8
                                prose-img:rounded-xl prose-img:border prose-img:border-white/10"
                            >
                                <ReactMarkdown remarkPlugins={[remarkGfm]}>{readme}</ReactMarkdown>
                            </div>
                        </div>
                    </motion.div>
                ) : (
                    <div
                        onClick={() => setIsExpanded(true)}
                        className="p-5 cursor-pointer hover:bg-white/3 transition-colors flex items-center justify-between"
                    >
                        <div className="relative max-h-20 overflow-hidden text-xs text-slate-400 leading-relaxed max-w-3xl pointer-events-none select-none">
                            <ReactMarkdown remarkPlugins={[remarkGfm]}>{readme.split('\n').slice(0, 4).join('\n')}</ReactMarkdown>
                            <div className="absolute inset-x-0 bottom-0 h-10 bg-gradient-to-t from-slate-950/80 to-transparent" />
                        </div>
                        <div className="flex items-center gap-1.5 text-xs font-semibold text-[#818cf8] shrink-0 ml-4">
                            <span>Click to expand drop-down</span>
                            <ChevronDown className="h-4 w-4" />
                        </div>
                    </div>
                )}
            </AnimatePresence>
        </div>
    );
}

/* ─── ResultsView ─── */
function ResultsView({ data, onReanalyze }) {
    const {
        repoName, repoUrl, githubMeta, techStack, languageStats,
        totalFiles, fileTree, aiSummary, codeInsights, contributors, commitCount,
        releases, readme, fromCache, analyzedAt,
    } = data;

    return (
        <motion.div
            initial={{ opacity: 0, y: 16 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.45, ease: 'easeOut' }}
            className="space-y-5"
        >
            {/* ── Cache Notification Banner ── */}
            {fromCache && (
                <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-3 rounded-2xl border border-emerald-500/30 bg-emerald-500/10 p-4 backdrop-blur-xl">
                    <div className="flex items-center gap-3">
                        <div className="grid h-8 w-8 place-items-center rounded-xl bg-emerald-500/20 border border-emerald-500/30 shrink-0">
                            <CheckCircle2 className="h-4 w-4 text-emerald-400" />
                        </div>
                        <div>
                            <p className="text-xs font-bold uppercase tracking-wider text-emerald-400">Already Analyzed Repository</p>
                            <p className="text-xs text-slate-300 mt-0.5">
                                Loaded instantly from database cache {analyzedAt ? `(Saved on ${formatDate(analyzedAt)})` : ''}.
                            </p>
                        </div>
                    </div>
                    {onReanalyze && (
                        <button
                            onClick={() => onReanalyze(repoUrl)}
                            className="flex items-center justify-center gap-2 rounded-xl border border-emerald-500/40 bg-emerald-500/20 px-4 py-2 text-xs font-semibold text-emerald-200 transition-all hover:bg-emerald-500/30 active:scale-[0.98] shrink-0"
                        >
                            <RefreshCw className="h-3.5 w-3.5" />
                            Re-analyze Fresh
                        </button>
                    )}
                </div>
            )}
            {/* ── Repo Header ── */}
            <div className="rounded-2xl border border-white/8 bg-slate-950/60 backdrop-blur-xl p-6">
                <div className="flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between">
                    <div className="flex items-center gap-4">
                        {githubMeta?.ownerAvatar && (
                            <a href={githubMeta.ownerProfileUrl} target="_blank" rel="noopener noreferrer">
                                <img
                                    src={githubMeta.ownerAvatar}
                                    alt={githubMeta.owner}
                                    className="h-14 w-14 rounded-2xl border border-white/10 object-cover transition-opacity hover:opacity-80"
                                />
                            </a>
                        )}
                        <div>
                            <div className="flex items-center gap-2 flex-wrap">
                                <h2 className="text-xl font-bold text-white tracking-tight">{repoName}</h2>
                                {githubMeta?.isArchived && (
                                    <span className="rounded-full border border-amber-500/30 bg-amber-500/10 px-2 py-0.5 text-[10px] font-semibold text-amber-400">Archived</span>
                                )}
                                {githubMeta?.isFork && (
                                    <span className="rounded-full border border-white/10 bg-white/5 px-2 py-0.5 text-[10px] font-semibold text-slate-400">Fork</span>
                                )}
                                {githubMeta?.license && (
                                    <span className="rounded-full border border-white/10 bg-white/5 px-2 py-0.5 text-[10px] font-semibold text-slate-400" title={githubMeta.licenseName}>
                                        {githubMeta.license}
                                    </span>
                                )}
                            </div>
                            {githubMeta?.owner && (
                                <p className="mt-0.5 text-sm text-slate-400">
                                    by <a href={githubMeta.ownerProfileUrl} target="_blank" rel="noopener noreferrer" className="font-medium text-slate-200 hover:text-white transition-colors">{githubMeta.owner}</a>
                                    <span className="ml-1.5 text-[10px] text-slate-600 uppercase">{githubMeta.ownerType}</span>
                                </p>
                            )}
                            {githubMeta?.description && (
                                <p className="mt-1.5 text-sm text-slate-400 max-w-lg leading-relaxed">{githubMeta.description}</p>
                            )}
                            {githubMeta?.topics?.length > 0 && (
                                <div className="mt-2 flex flex-wrap gap-1.5">
                                    {githubMeta.topics.slice(0, 8).map(t => (
                                        <span key={t} className="rounded-full border border-[#A6C8FF]/20 bg-[#A6C8FF]/10 px-2 py-0.5 text-[10px] font-medium text-[#A6C8FF]">
                                            {t}
                                        </span>
                                    ))}
                                </div>
                            )}
                        </div>
                    </div>
                    <a
                        href={repoUrl}
                        target="_blank"
                        rel="noopener noreferrer"
                        className="flex items-center gap-1.5 self-start rounded-xl border border-white/10 bg-white/5 px-3 py-2 text-xs font-medium text-slate-300 transition-all hover:bg-white/10 hover:text-white sm:self-auto"
                    >
                        View on GitHub
                        <ArrowUpRight className="h-3.5 w-3.5" />
                    </a>
                </div>

                {/* Stats row */}
                {githubMeta && (
                    <div className="mt-5 flex flex-wrap gap-2.5">
                        <StatBadge icon={Star}       label="Stars"       value={formatNum(githubMeta.stars)}       color="text-amber-400" />
                        <StatBadge icon={GitFork}    label="Forks"       value={formatNum(githubMeta.forks)}       color="text-[#818cf8]" />
                        <StatBadge icon={Eye}        label="Watchers"    value={formatNum(githubMeta.watchers)}    color="text-cyan-400" />
                        <StatBadge icon={AlertCircle} label="Open Issues" value={formatNum(githubMeta.openIssues)} color="text-rose-400" />
                        {commitCount != null && (
                            <StatBadge icon={GitCommit} label="Commits"  value={formatNum(commitCount)}            color="text-[#A6C8FF]" />
                        )}
                        <StatBadge icon={FileCode}   label="Total Files" value={formatNum(totalFiles)}             color="text-[#A6C8FF]" />
                        {githubMeta.size > 0 && (
                            <StatBadge icon={Layers} label="Repo Size"   value={formatSize(githubMeta.size)}       color="text-emerald-400" />
                        )}
                        <StatBadge icon={Calendar}   label="Created"     value={formatDate(githubMeta.createdAt)}  color="text-slate-400" />
                        <StatBadge icon={Calendar}   label="Last Pushed" value={formatDate(githubMeta.pushedAt)}   color="text-slate-400" />
                        {githubMeta.homepage && (
                            <StatBadge icon={Globe} label="Homepage" value="Visit site ↗" color="text-cyan-400" href={githubMeta.homepage} />
                        )}
                    </div>
                )}
            </div>

            {/* ── AI Summary (README) ── */}
            {aiSummary && <AISummaryCard ai={aiSummary} />}

            {/* ── Code Insights ── */}
            {codeInsights && <CodeInsightsCard insights={codeInsights} />}

            {/* ── Tech Stack + Languages ── */}
            <div className="grid gap-5 lg:grid-cols-2">
                {techStack?.length > 0 && (
                    <SectionCard title="Tech Stack" icon={GitBranch} accentColor="#A6C8FF" badge={techStack.length}>
                        <div className="flex flex-wrap gap-2">
                            {techStack.map(tech => (
                                <span key={tech} className="rounded-full border border-[#A6C8FF]/25 bg-[#A6C8FF]/10 px-3 py-1 text-xs font-medium text-[#A6C8FF]">
                                    {tech}
                                </span>
                            ))}
                        </div>
                    </SectionCard>
                )}
                {languageStats?.length > 0 && (
                    <SectionCard title="Languages" icon={FileCode} accentColor="#34d399" badge={languageStats.length}>
                        <LanguageBar stats={languageStats} />
                    </SectionCard>
                )}
            </div>

            {/* ── Full Repository File Structure Tree ── */}
            {fileTree && fileTree.length > 0 && (
                <FileTreeCard fileTree={fileTree} totalFiles={totalFiles} />
            )}

            {/* ── Contributors + Releases ── */}
            <div className="grid gap-5 lg:grid-cols-2">
                {contributors?.filter(c => c.type !== 'Bot').length > 0 && (
                    <ContributorsCard contributors={contributors} />
                )}
                {releases?.length > 0 && (
                    <ReleasesCard releases={releases} />
                )}
            </div>

            {/* ── README ── */}
            {readme && <ReadmeCard readme={readme} repoName={repoName} repoUrl={repoUrl} />}
        </motion.div>
    );
}

/* ─── Loading Steps ─── */
const LOADING_STEPS = [
    { label: 'Cloning repo',         icon: GitBranch },
    { label: 'Parsing file tree',    icon: FileCode },
    { label: 'Fetching GitHub data', icon: Globe },
    { label: 'Detecting tech stack', icon: Layers },
    { label: 'AI analysis',          icon: Sparkles },
];

function LoadingView() {
    return (
        <motion.div
            key="loading"
            initial={{ opacity: 0, y: 12 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0 }}
            className="flex flex-col items-center justify-center gap-8 rounded-2xl border border-white/8 bg-slate-950/60 py-20 backdrop-blur-xl"
        >
            {/* Spinner */}
            <div className="relative h-16 w-16">
                <div className="absolute inset-0 rounded-full border-2 border-[#A6C8FF]/15" />
                <div className="absolute inset-0 rounded-full border-t-2 border-[#A6C8FF] animate-spin" />
                <div className="absolute inset-2 rounded-full border-t border-[#818cf8]/60 animate-spin" style={{ animationDuration: '0.75s', animationDirection: 'reverse' }} />
                <div className="absolute inset-[18px] rounded-full bg-[#A6C8FF]/10" />
            </div>

            <div className="text-center">
                <p className="font-semibold text-white">Analyzing repository…</p>
                <p className="mt-1 text-sm text-slate-500">This may take 20–40 s for large repos</p>
            </div>

            {/* Step indicators */}
            <div className="grid grid-cols-2 gap-x-6 gap-y-2.5 sm:grid-cols-5">
                {LOADING_STEPS.map(({ label, icon: Icon }, i) => (
                    <motion.div
                        key={label}
                        initial={{ opacity: 0, y: 6 }}
                        animate={{ opacity: 1, y: 0 }}
                        transition={{ delay: i * 0.12 }}
                        className="flex flex-col items-center gap-1.5"
                    >
                        <div className="relative grid h-8 w-8 place-items-center rounded-lg border border-white/10 bg-white/5">
                            <Icon className="h-4 w-4 text-[#A6C8FF]" />
                            <span className="absolute -bottom-0.5 -right-0.5 h-2 w-2 rounded-full bg-[#A6C8FF] animate-pulse" style={{ animationDelay: `${i * 0.25}s` }} />
                        </div>
                        <span className="text-[10px] text-slate-500 text-center leading-tight">{label}</span>
                    </motion.div>
                ))}
            </div>
        </motion.div>
    );
}

/* ─── HistorySection ─── */
function HistorySection({ history, onSelectRepo }) {
    if (!history || history.length === 0) return null;

    return (
        <div className="w-full max-w-4xl space-y-3 text-left mt-6">
            <div className="flex items-center gap-2">
                <History className="h-4 w-4 text-[#A6C8FF]" />
                <span className="text-xs font-semibold uppercase tracking-wider text-slate-300">Recently Analyzed Repositories</span>
                <span className="rounded-full bg-white/8 px-2 py-0.5 text-[10px] text-slate-400 font-mono">
                    {history.length}
                </span>
            </div>

            <div className="grid grid-cols-1 gap-2.5 sm:grid-cols-2">
                {history.map((item) => (
                    <motion.div
                        key={item._id || item.repoUrl}
                        whileHover={{ scale: 1.01 }}
                        whileTap={{ scale: 0.99 }}
                        onClick={() => onSelectRepo(item.repoUrl)}
                        className="flex items-center gap-3 rounded-xl border border-white/8 bg-white/3 p-3 transition-all hover:bg-white/8 hover:border-white/15 cursor-pointer group"
                    >
                        {item.githubMeta?.ownerAvatar ? (
                            <img
                                src={item.githubMeta.ownerAvatar}
                                alt={item.repoName}
                                className="h-9 w-9 rounded-xl border border-white/10 object-cover shrink-0"
                            />
                        ) : (
                            <div className="grid h-9 w-9 place-items-center rounded-xl border border-white/10 bg-white/5 shrink-0">
                                <GitBranch className="h-4 w-4 text-[#A6C8FF]" />
                            </div>
                        )}

                        <div className="min-w-0 flex-1">
                            <div className="flex items-center justify-between gap-1">
                                <p className="text-xs font-semibold text-white group-hover:text-[#A6C8FF] transition-colors truncate">
                                    {item.repoName}
                                </p>
                                {item.githubMeta?.stars != null && (
                                    <span className="flex items-center gap-1 text-[10px] text-amber-400 font-mono shrink-0">
                                        <Star className="h-3 w-3 fill-amber-400/20" />
                                        {formatNum(item.githubMeta.stars)}
                                    </span>
                                )}
                            </div>
                            <div className="flex items-center justify-between gap-2 mt-1">
                                <p className="text-[10px] text-slate-500 truncate">
                                    {item.techStack?.slice(0, 3).join(', ') || 'Analyzed'}
                                </p>
                                <span className="text-[10px] text-slate-500 font-mono shrink-0">
                                    {formatDate(item.analyzedAt || item.updatedAt)}
                                </span>
                            </div>
                        </div>
                        <ArrowUpRight className="h-3.5 w-3.5 text-slate-600 group-hover:text-slate-300 transition-colors shrink-0" />
                    </motion.div>
                ))}
            </div>
        </div>
    );
}

/* ─── Main Page ─── */
export default function OverviewPage({ user }) {
    const { getToken } = useAuth();
    const [url, setUrl] = useState('');
    const [status, setStatus] = useState('idle'); // idle | loading | done | error
    const [result, setResult] = useState(null);
    const [errorMsg, setErrorMsg] = useState('');
    const [history, setHistory] = useState([]);
    const inputRef = useRef(null);

    const fetchHistory = async () => {
        try {
            const token = await getToken();
            const res = await fetch(`${API_URL}/api/overview/history`, {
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

    async function handleAnalyze(e, force = false, targetUrl = null) {
        if (e && e.preventDefault) e.preventDefault();
        const repoToAnalyze = targetUrl || url;
        const trimmed = repoToAnalyze.trim();
        if (!trimmed) return;

        setUrl(trimmed);
        setStatus('loading');
        setResult(null);
        setErrorMsg('');

        try {
            const token = await getToken();
            const res = await fetch(`${API_URL}/api/overview`, {
                method: 'POST',
                headers: {
                    'Content-Type': 'application/json',
                    ...(token ? { Authorization: `Bearer ${token}` } : {})
                },
                body: JSON.stringify({ repoUrl: trimmed, forceReanalyze: force })
            });

            const data = await res.json();

            if (!res.ok || !data.success) {
                throw new Error(data.error || 'Failed to analyze the repository.');
            }

            setResult(data);
            setStatus('done');
            fetchHistory();
        } catch (err) {
            setErrorMsg(err.message || 'Something went wrong.');
            setStatus('error');
        }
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
            <div className="relative z-10">
                {/* Page Header */}
                <div className="mb-8">
                    <p className="font-mono text-[11px] font-semibold uppercase tracking-[0.2em] text-[#A6C8FF]">
                        Workspace / Overview
                    </p>
                    <h1 className="mt-2 text-2xl font-bold tracking-tight text-white">
                        Repository Overview
                    </h1>
                    <p className="mt-1 text-sm text-slate-400">
                        Enter a public GitHub URL to get author info, tech stack, language stats, contributor data, and an AI-powered README summary.
                    </p>
                </div>

                {/* URL Input Form */}
                <form onSubmit={handleAnalyze} className="mb-8">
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
                                className="w-full rounded-xl border border-white/10 bg-white/5 py-3 pl-10 pr-10 text-sm text-white placeholder:text-slate-500 backdrop-blur-xl focus:border-[#A6C8FF]/50 focus:outline-none focus:ring-1 focus:ring-[#A6C8FF]/30 disabled:opacity-50 transition-all"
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
                            className="flex items-center justify-center gap-2 rounded-xl border border-[#A6C8FF]/30 bg-[#A6C8FF]/15 px-6 py-3 text-sm font-semibold text-[#A6C8FF] transition-all hover:bg-[#A6C8FF]/25 hover:border-[#A6C8FF]/50 disabled:cursor-not-allowed disabled:opacity-40"
                        >
                            <ScanLine className="h-4 w-4" />
                            {status === 'loading' ? 'Analyzing…' : 'Analyze'}
                        </button>
                    </div>
                </form>

                {/* States */}
                <AnimatePresence mode="wait">
                    {/* Loading */}
                    {status === 'loading' && <LoadingView />}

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
                                <p className="font-semibold text-rose-300">Analysis failed</p>
                                <p className="mt-0.5 text-sm text-rose-400/80">{errorMsg}</p>
                                <button
                                    onClick={handleClear}
                                    className="mt-3 text-xs font-medium text-rose-400 underline hover:text-rose-300"
                                >
                                    Try another URL
                                </button>
                            </div>
                        </motion.div>
                    )}

                    {/* Idle prompt */}
                    {status === 'idle' && (
                        <motion.div
                            key="idle"
                            initial={{ opacity: 0 }}
                            animate={{ opacity: 1 }}
                            exit={{ opacity: 0 }}
                            className="flex flex-col items-center justify-center gap-4 rounded-2xl border border-dashed border-white/10 py-12 text-center"
                        >
                            <div className="grid h-14 w-14 place-items-center rounded-2xl border border-white/10 bg-white/5">
                                <ScanLine className="h-7 w-7 text-[#A6C8FF]" />
                            </div>
                            <div>
                                <p className="font-semibold text-slate-300">Paste a GitHub repository URL above</p>
                                <p className="mt-1 text-sm text-slate-500">
                                    Supports any public repository — get metadata, tech stack, contributors &amp; AI insights
                                </p>
                            </div>

                            {/* What you get */}
                            <div className="mt-1 grid grid-cols-2 gap-2 text-left sm:grid-cols-4">
                                {[
                                    { icon: Globe,      label: 'GitHub Metadata' },
                                    { icon: GitBranch,  label: 'Tech Stack' },
                                    { icon: Users,      label: 'Contributors' },
                                    { icon: Sparkles,   label: 'AI Analysis' },
                                ].map(({ icon: Icon, label }) => (
                                    <div key={label} className="flex items-center gap-2 rounded-lg border border-white/8 bg-white/3 px-3 py-2">
                                        <Icon className="h-3.5 w-3.5 text-[#A6C8FF] flex-shrink-0" />
                                        <span className="text-xs text-slate-400">{label}</span>
                                    </div>
                                ))}
                            </div>

                            {/* Quick examples */}
                            <div className="flex flex-wrap justify-center gap-2">
                                {EXAMPLES.map(eg => (
                                    <button
                                        key={eg}
                                        onClick={() => handleAnalyze(null, false, eg)}
                                        className="rounded-lg border border-white/8 bg-white/5 px-3 py-1.5 font-mono text-[10px] text-slate-400 transition-colors hover:bg-white/8 hover:text-white"
                                    >
                                        {eg.replace('https://github.com/', '')}
                                    </button>
                                ))}
                            </div>

                            {/* Recently Analyzed Repositories List */}
                            <HistorySection
                                history={history}
                                onSelectRepo={(repoUrl) => handleAnalyze(null, false, repoUrl)}
                            />
                        </motion.div>
                    )}

                    {/* Results */}
                    {status === 'done' && result && (
                        <ResultsView
                            key="results"
                            data={result}
                            onReanalyze={(repoUrl) => handleAnalyze(null, true, repoUrl)}
                        />
                    )}
                </AnimatePresence>
            </div>
        </DashboardLayout>
    );
}
