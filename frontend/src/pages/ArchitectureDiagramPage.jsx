import { useState, useCallback, useRef, useEffect, useMemo } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import {
    Box, Search, X, AlertCircle, GitBranch,
    FileCode2, Loader2, Link,
    FolderOpen, Info, Layers, ChevronRight,
    History, RefreshCw
} from 'lucide-react';
import { ReactFlowProvider } from 'reactflow';
import { useAuth } from '@clerk/clerk-react';
import DashboardLayout from '../components/DashboardLayout';
import GraphView from '../components/GraphView';
import CodeViewer from '../components/CodeViewer';
import DiagramHistoryDrawer from '../components/DiagramHistoryDrawer';
import DiagramHistorySection from '../components/DiagramHistorySection';

const API_URL = import.meta.env.VITE_API_URL || 'http://localhost:3000';

const EXAMPLES = [
    'https://github.com/facebook/react',
    'https://github.com/expressjs/express',
    'https://github.com/vitejs/vite',
];

/* ─── Stats bar chip ─── */
function StatChip({ label, value, color }) {
    return (
        <div className="flex items-center gap-2.5 rounded-xl border border-white/8 bg-white/5 px-4 py-2.5">
            <span className="h-2.5 w-2.5 rounded-full" style={{ background: color, boxShadow: `0 0 8px ${color}` }} />
            <div>
                <p className="text-[10px] text-slate-500 uppercase tracking-wider font-mono">{label}</p>
                <p className="text-sm font-semibold text-white font-mono">{value.toLocaleString()}</p>
            </div>
        </div>
    );
}

/* ─── Legend ─── */
function Legend() {
    const items = [
        { color: '#c084fc', label: 'UI / Presentation (Tier 1)', border: '#c084fc' },
        { color: '#38bdf8', label: 'API / Controllers (Tier 2)', border: '#38bdf8' },
        { color: '#34d399', label: 'Business Logic (Tier 3)', border: '#34d399' },
        { color: '#fbbf24', label: 'Data / Models (Tier 4)', border: '#fbbf24' },
        { color: '#94a3b8', label: 'Utilities / Shared (Tier 5)', border: '#94a3b8' },
    ];
    return (
        <div className="flex flex-wrap items-center gap-4">
            {items.map(({ color, label, border }) => (
                <div key={label} className="flex items-center gap-2">
                    <span
                        className="inline-block h-3 w-3 rounded-sm border"
                        style={{ background: `${color}20`, borderColor: border }}
                    />
                    <span className="text-xs text-slate-400">{label}</span>
                </div>
            ))}
        </div>
    );
}

/* ─── Module Detail Slide-over Panel ─── */
function ModulePanel({ nodeId, graphData, onClose, onOpenFile }) {
    if (!nodeId || !graphData) return null;
    const node = graphData.nodes?.find(n => n.id === nodeId);
    if (!node) return null;

    const incoming = graphData.edges?.filter(e => e.target === nodeId).map(e => e.source) || [];
    const outgoing = graphData.edges?.filter(e => e.source === nodeId).map(e => e.target) || [];
    const files = node.files || [];

    return (
        <motion.div
            key={nodeId}
            initial={{ opacity: 0, x: 20 }}
            animate={{ opacity: 1, x: 0 }}
            exit={{ opacity: 0, x: 20 }}
            className="absolute top-4 right-4 z-20 w-96 rounded-2xl border border-white/10 bg-slate-950/95 backdrop-blur-xl shadow-2xl overflow-hidden flex flex-col max-h-[85%]"
        >
            {/* Header */}
            <div className="flex items-center justify-between gap-2 border-b border-white/8 bg-white/5 px-5 py-4 shrink-0">
                <div className="flex items-center gap-2.5 min-w-0">
                    <div className="p-2 rounded-xl bg-purple-500/15 border border-purple-500/30 text-purple-400">
                        <Box size={18} />
                    </div>
                    <div className="min-w-0">
                        <span className="font-mono text-xs font-bold text-white truncate block">{node.id}</span>
                        {node.layer && (
                            <span className="inline-block mt-0.5 rounded bg-purple-500/20 border border-purple-500/30 px-2 py-0.5 font-mono text-[10px] text-purple-300 font-medium uppercase tracking-wider">
                                {node.layer}
                            </span>
                        )}
                    </div>
                </div>
                <button
                    onClick={onClose}
                    className="shrink-0 rounded-xl p-1.5 text-slate-400 hover:bg-white/10 hover:text-white transition-colors"
                >
                    <X size={16} />
                </button>
            </div>

            {/* Scrollable content */}
            <div className="p-5 space-y-5 text-xs overflow-y-auto custom-scrollbar">
                {/* Module Stats */}
                <div className="grid grid-cols-2 gap-2">
                    <div className="rounded-xl border border-white/8 bg-white/5 p-3">
                        <p className="text-[10px] uppercase font-mono text-slate-500">Source Files</p>
                        <p className="mt-1 text-base font-bold text-white font-mono">{node.fileCount || files.length}</p>
                    </div>
                    <div className="rounded-xl border border-white/8 bg-white/5 p-3">
                        <p className="text-[10px] uppercase font-mono text-slate-500">Entities</p>
                        <p className="mt-1 text-base font-bold text-white font-mono">{node.entityCount || 0}</p>
                    </div>
                </div>

                {/* Module Files List */}
                <div>
                    <p className="mb-2 font-mono text-[10px] uppercase tracking-widest text-slate-400 flex items-center gap-1.5 font-semibold">
                        <FileCode2 size={12} className="text-cyan-400" /> Module Files ({files.length})
                    </p>
                    {files.length === 0 ? (
                        <p className="text-slate-500 italic">No direct files in module</p>
                    ) : (
                        <div className="space-y-1.5 max-h-48 overflow-y-auto pr-1">
                            {files.map((file) => {
                                const filePath = typeof file === 'string' ? file : file.path;
                                const fileLabel = typeof file === 'string' ? file : (file.label || file.path);
                                const fileContent = typeof file === 'object' ? file.content : null;

                                return (
                                    <button
                                        key={filePath}
                                        onClick={() => onOpenFile(filePath, fileContent)}
                                        className="w-full flex items-center justify-between gap-2 rounded-xl border border-white/8 bg-white/5 px-3 py-2 text-left font-mono text-xs text-slate-200 hover:bg-cyan-500/10 hover:border-cyan-500/30 hover:text-cyan-300 transition-all group"
                                    >
                                        <div className="flex items-center gap-2 min-w-0">
                                            <FileCode2 size={13} className="text-cyan-400 shrink-0" />
                                            <span className="truncate">{fileLabel}</span>
                                        </div>
                                        <ChevronRight size={12} className="text-slate-500 group-hover:text-cyan-400 shrink-0" />
                                    </button>
                                );
                            })}
                        </div>
                    )}
                </div>

                {/* Relationships */}
                <div className="space-y-3 pt-2 border-t border-white/8">
                    <div>
                        <p className="mb-1.5 font-mono text-[10px] uppercase tracking-widest text-slate-400 flex items-center gap-1">
                            <Link size={10} className="text-purple-400" /> Dependencies ({outgoing.length})
                        </p>
                        {outgoing.length === 0 ? (
                            <p className="text-slate-500 italic text-[11px]">No outgoing module dependencies</p>
                        ) : (
                            <ul className="space-y-1 max-h-24 overflow-y-auto">
                                {outgoing.map(id => (
                                    <li key={id} className="truncate rounded-lg bg-white/5 px-2 py-1 font-mono text-slate-300 text-[11px]">
                                        → {id}
                                    </li>
                                ))}
                            </ul>
                        )}
                    </div>

                    <div>
                        <p className="mb-1.5 font-mono text-[10px] uppercase tracking-widest text-slate-400 flex items-center gap-1">
                            <Link size={10} className="text-purple-400" /> Consumers ({incoming.length})
                        </p>
                        {incoming.length === 0 ? (
                            <p className="text-slate-500 italic text-[11px]">No modules depend on this layer</p>
                        ) : (
                            <ul className="space-y-1 max-h-24 overflow-y-auto">
                                {incoming.map(id => (
                                    <li key={id} className="truncate rounded-lg bg-white/5 px-2 py-1 font-mono text-slate-300 text-[11px]">
                                        ← {id}
                                    </li>
                                ))}
                            </ul>
                        )}
                    </div>
                </div>
            </div>
        </motion.div>
    );
}

/* ─── Loading animation ─── */
function LoadingView({ repoName }) {
    const steps = [
        'Cloning repository…',
        'Detecting architecture layers…',
        'Clustering directories & modules…',
        'Mapping inter-tier boundaries…',
    ];
    const [step, setStep] = useState(0);

    useEffect(() => {
        const id = setInterval(() => {
            setStep(prev => (prev + 1) % steps.length);
        }, 1800);
        return () => clearInterval(id);
    }, [steps.length]);

    return (
        <motion.div
            key="loading"
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            className="flex flex-col items-center justify-center gap-6 py-24"
        >
            <div className="relative">
                <div className="h-16 w-16 rounded-full border-2 border-white/10" />
                <motion.div
                    className="absolute inset-0 rounded-full border-2 border-transparent border-t-[#c084fc]"
                    animate={{ rotate: 360 }}
                    transition={{ duration: 1, repeat: Infinity, ease: 'linear' }}
                />
                <div className="absolute inset-0 flex items-center justify-center">
                    <Box size={22} className="text-purple-400" />
                </div>
            </div>
            <div className="text-center">
                {repoName && (
                    <p className="mb-1 font-mono text-[11px] text-slate-500 uppercase tracking-widest">
                        {repoName}
                    </p>
                )}
                <AnimatePresence mode="wait">
                    <motion.p
                        key={step}
                        initial={{ opacity: 0, y: 6 }}
                        animate={{ opacity: 1, y: 0 }}
                        exit={{ opacity: 0, y: -6 }}
                        className="text-sm font-medium text-slate-300"
                    >
                        {steps[step]}
                    </motion.p>
                </AnimatePresence>
                <p className="mt-1.5 text-xs text-slate-600">
                    Generating system architecture visualization
                </p>
            </div>
        </motion.div>
    );
}

/* ─── Main Page ─── */
function ArchitectureDiagramPage({ user }) {
    const { getToken } = useAuth();
    const [url, setUrl] = useState('');
    const [status, setStatus] = useState('idle'); // idle | loading | done | error
    const [graphData, setGraphData] = useState(null);
    const [selectedLayer, setSelectedLayer] = useState('All');
    const [repoName, setRepoName] = useState('');
    const [clonedTo, setClonedTo] = useState(null);
    const [errorMsg, setErrorMsg] = useState('');
    const [selectedNodeId, setSelectedNodeId] = useState(null);
    const [activeCodeViewer, setActiveCodeViewer] = useState(null); // { filePath, content }
    const [history, setHistory] = useState([]);
    const [isHistoryOpen, setIsHistoryOpen] = useState(false);
    const inputRef = useRef(null);

    const fetchHistory = useCallback(async () => {
        try {
            const token = await getToken();
            const res = await fetch(`${API_URL}/api/analyze/history`, {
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
    }, [getToken]);

    useEffect(() => {
        fetchHistory();
    }, [fetchHistory]);

    async function handleDeleteHistoryItem(id) {
        try {
            const token = await getToken();
            const res = await fetch(`${API_URL}/api/analyze/history/${id}`, {
                method: 'DELETE',
                headers: {
                    ...(token ? { Authorization: `Bearer ${token}` } : {})
                }
            });
            if (res.ok) {
                setHistory(prev => prev.filter(item => item._id !== id));
            }
        } catch {
            /* ignore deletion error */
        }
    }

    const handleAnalyze = useCallback(async (e, force = false, targetUrl = null) => {
        if (e && e.preventDefault) e.preventDefault();
        const repoToAnalyze = targetUrl || url;
        const trimmed = repoToAnalyze.trim();
        if (!trimmed) return;

        setUrl(trimmed);
        setStatus('loading');
        setGraphData(null);
        setSelectedNodeId(null);
        setActiveCodeViewer(null);
        setErrorMsg('');
        setRepoName('');
        setClonedTo(null);

        try {
            const token = await getToken();
            const res = await fetch(`${API_URL}/api/analyze`, {
                method: 'POST',
                headers: {
                    'Content-Type': 'application/json',
                    ...(token ? { Authorization: `Bearer ${token}` } : {})
                },
                body: JSON.stringify({ repoUrl: trimmed, forceReanalyze: force }),
            });

            const data = await res.json();

            if (!res.ok || !data.success) {
                throw new Error(data.error || `Server error ${res.status}`);
            }

            const arch = data.diagrams?.architecture;
            if (!arch || !arch.nodes) {
                throw new Error('No architecture diagram data returned from server.');
            }

            setGraphData(arch);
            setRepoName(data.repoName || '');
            setClonedTo(data.clonedTo || null);
            setStatus('done');
            fetchHistory();
        } catch (err) {
            setErrorMsg(err.message);
            setStatus('error');
        }
    }, [url, getToken, fetchHistory]);

    const handleClear = () => {
        setUrl('');
        setStatus('idle');
        setGraphData(null);
        setSelectedLayer('All');
        setSelectedNodeId(null);
        setActiveCodeViewer(null);
        setErrorMsg('');
        setRepoName('');
        setClonedTo(null);
        setTimeout(() => inputRef.current?.focus(), 50);
    };

    const handleOpenFile = useCallback(async (filePath, fileContent = null) => {
        let content = fileContent;
        setActiveCodeViewer({ filePath, content });

        if (content === null && clonedTo) {
            try {
                const res = await fetch(`${API_URL}/api/file`, {
                    method: 'POST',
                    headers: { 'Content-Type': 'application/json' },
                    body: JSON.stringify({ repoPath: clonedTo, filePath }),
                });
                const fileRes = await res.json();
                if (fileRes.success) {
                    setActiveCodeViewer({ filePath, content: fileRes.content });
                } else {
                    setActiveCodeViewer({ filePath, content: `// Error loading file content: ${fileRes.error}` });
                }
            } catch (err) {
                setActiveCodeViewer({ filePath, content: `// Error loading file content: ${err.message}` });
            }
        }
    }, [clonedTo]);

    const handleNodeClick = useCallback((nodeId, _nodeData) => {
        setSelectedNodeId(nodeId);
    }, []);

    const layers = useMemo(() => {
        if (!graphData?.nodes) return ['All'];
        const layerSet = new Set(['All']);
        graphData.nodes.forEach(n => {
            if (n.layer) layerSet.add(n.layer);
        });
        return Array.from(layerSet);
    }, [graphData]);

    const filteredNodes = useMemo(() => {
        if (!graphData?.nodes) return [];
        if (selectedLayer === 'All') return graphData.nodes;
        return graphData.nodes.filter(n => n.layer === selectedLayer || n.layer?.includes(selectedLayer));
    }, [graphData, selectedLayer]);

    const filteredEdges = useMemo(() => {
        if (!graphData?.edges) return [];
        if (selectedLayer === 'All') return graphData.edges;
        const validNodeIds = new Set(filteredNodes.map(n => n.id));
        return graphData.edges.filter(e => validNodeIds.has(e.source) && validNodeIds.has(e.target));
    }, [graphData, filteredNodes, selectedLayer]);

    const moduleCount = graphData?.nodes?.length ?? 0;
    const edgeCount   = graphData?.edges?.length ?? 0;
    const totalFiles  = graphData?.nodes?.reduce((sum, n) => sum + (n.fileCount || n.files?.length || 0), 0) ?? 0;

    return (
        <DashboardLayout user={user}>
            <div className="relative z-10">
                {/* ── File Content Modal ── */}
                {activeCodeViewer && (
                    <CodeViewer
                        filePath={activeCodeViewer.filePath}
                        content={activeCodeViewer.content}
                        onClose={() => setActiveCodeViewer(null)}
                    />
                )}

                {/* ── History Drawer ── */}
                <DiagramHistoryDrawer
                    isOpen={isHistoryOpen}
                    onClose={() => setIsHistoryOpen(false)}
                    history={history}
                    onSelectRepo={(repoUrl) => handleAnalyze(null, false, repoUrl)}
                    onDeleteItem={handleDeleteHistoryItem}
                    accentColor="#c084fc"
                    title="Architecture Diagram History"
                />

                {/* ── Header ── */}
                <div className="mb-8">
                    <p className="font-mono text-[11px] font-semibold uppercase tracking-[0.2em] text-purple-400">
                        Workspace / System Architecture
                    </p>
                    <h1 className="mt-2 text-2xl font-bold tracking-tight text-white">
                        System Architecture
                    </h1>
                    <p className="mt-1 text-sm text-slate-400">
                        High-level architectural visualization categorized into Presentation, API, Domain Logic,
                        and Data tiers. Grouped by modules to clarify your system topology.
                    </p>
                </div>

                {/* ── URL Input & Actions ── */}
                <form onSubmit={handleAnalyze} className="mb-8">
                    <div className="flex flex-col gap-3 sm:flex-row">
                        <div className="relative flex-1">
                            <GitBranch className="absolute left-3.5 top-1/2 h-4 w-4 -translate-y-1/2 text-slate-500 pointer-events-none" />
                            <input
                                ref={inputRef}
                                type="url"
                                value={url}
                                onChange={e => setUrl(e.target.value)}
                                placeholder="https://github.com/owner/repository"
                                disabled={status === 'loading'}
                                className="w-full rounded-xl border border-white/10 bg-white/5 py-3 pl-10 pr-10 text-sm text-white placeholder:text-slate-500 backdrop-blur-xl focus:border-purple-500/50 focus:outline-none focus:ring-1 focus:ring-purple-500/30 disabled:opacity-50 transition-all"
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
                        <div className="flex items-center gap-2">
                            <button
                                type="submit"
                                disabled={status === 'loading' || !url.trim()}
                                className="flex-1 sm:flex-initial flex items-center justify-center gap-2 rounded-xl border border-purple-500/40 bg-purple-500/15 px-6 py-3 text-sm font-semibold text-purple-300 transition-all hover:bg-purple-500/25 hover:border-purple-500/60 disabled:cursor-not-allowed disabled:opacity-40"
                            >
                                {status === 'loading'
                                    ? <><Loader2 className="h-4 w-4 animate-spin" /> Analyzing…</>
                                    : <><Box className="h-4 w-4" /> Build Architecture</>
                                }
                            </button>

                            {/* History Drawer Trigger Button */}
                            <button
                                type="button"
                                onClick={() => setIsHistoryOpen(true)}
                                className="flex items-center justify-center gap-2 rounded-xl border border-white/10 bg-white/5 px-4 py-3 text-xs font-semibold text-slate-300 hover:bg-white/10 hover:text-white transition-all shrink-0"
                                title="Open Architecture History"
                            >
                                <History className="h-4 w-4 text-[#c084fc]" />
                                <span className="hidden md:inline">History</span>
                                {history.length > 0 && (
                                    <span className="rounded-full bg-white/10 px-1.5 py-0.5 text-[10px] font-mono text-[#c084fc]">
                                        {history.length}
                                    </span>
                                )}
                            </button>
                        </div>
                    </div>
                </form>

                {/* ── Content states ── */}
                <AnimatePresence mode="wait">

                    {/* Loading */}
                    {status === 'loading' && <LoadingView key="loading" repoName={url} />}

                    {/* Error */}
                    {status === 'error' && (
                        <motion.div
                            key="error"
                            initial={{ opacity: 0, y: 10 }}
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
                            className="flex flex-col items-center justify-center gap-4 rounded-2xl border border-dashed border-white/10 py-16 text-center"
                        >
                            <div className="grid h-14 w-14 place-items-center rounded-2xl border border-white/10 bg-white/5">
                                <Box className="h-7 w-7 text-purple-400" />
                            </div>
                            <div>
                                <p className="font-semibold text-slate-300">
                                    Enter a GitHub repository URL above
                                </p>
                                <p className="mt-1 text-sm text-slate-500">
                                    We'll parse your project folders, organize modules by architectural layer, and construct the system diagram
                                </p>
                            </div>

                            {/* Feature chips */}
                            <div className="mt-1 grid grid-cols-2 gap-2 text-left sm:grid-cols-3">
                                {[
                                    { icon: Layers,   label: 'Layer classification' },
                                    { icon: Box,      label: 'Module grouping' },
                                    { icon: FileCode2, label: 'File code viewer' },
                                ].map(({ icon: Icon, label }) => (
                                    <div key={label} className="flex items-center gap-2 rounded-lg border border-white/8 bg-white/3 px-3 py-2">
                                        <Icon className="h-3.5 w-3.5 shrink-0 text-purple-400" />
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
                            <DiagramHistorySection
                                history={history}
                                onSelectRepo={(repoUrl) => handleAnalyze(null, false, repoUrl)}
                                accentColor="#c084fc"
                                title="Recently Analyzed Repositories"
                            />
                        </motion.div>
                    )}

                    {/* Results */}
                    {status === 'done' && graphData && (
                        <motion.div
                            key="results"
                            initial={{ opacity: 0, y: 12 }}
                            animate={{ opacity: 1, y: 0 }}
                            exit={{ opacity: 0 }}
                            className="space-y-5"
                        >
                            {/* Repo + stats bar */}
                            <div className="flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between">
                                <div>
                                    <div className="flex items-center gap-2">
                                        <FolderOpen size={16} className="text-purple-400" />
                                        <span className="font-mono text-sm font-bold text-white">{repoName}</span>
                                    </div>
                                    <p className="mt-0.5 font-mono text-[10px] text-slate-500 truncate max-w-xs">
                                        {url}
                                    </p>
                                </div>
                                <div className="flex flex-wrap items-center gap-2.5">
                                    <StatChip label="Modules"       value={moduleCount} color="#c084fc" />
                                    <StatChip label="Total files"   value={totalFiles}  color="#22d3ee" />
                                    <StatChip label="Module links"  value={edgeCount}   color="#818cf8" />

                                    <button
                                        onClick={() => handleAnalyze(null, true, url)}
                                        title="Re-analyze repository from scratch"
                                        className="flex items-center gap-1.5 rounded-xl border border-white/10 bg-white/5 px-3 py-2.5 text-xs font-semibold text-slate-300 hover:bg-white/10 hover:text-white transition-colors"
                                    >
                                        <RefreshCw size={13} />
                                        <span className="hidden sm:inline">Re-analyze</span>
                                    </button>
                                </div>
                            </div>

                            {/* Graph canvas */}
                            <div className="relative rounded-2xl border border-white/10 bg-slate-950/60 backdrop-blur-xl overflow-hidden"
                                style={{ height: '65vh', minHeight: '480px' }}>

                                {/* Toolbar overlay with Layer Filters */}
                                <div className="absolute top-3 left-3 right-3 z-10 flex flex-wrap items-center justify-between gap-2 pointer-events-none">
                                    <div className="flex items-center gap-1.5 rounded-xl border border-white/10 bg-slate-950/90 backdrop-blur-md px-3 py-1.5 pointer-events-auto shadow-xl">
                                        <Info size={12} className="text-purple-400" />
                                        <span className="text-[11px] text-slate-300">
                                            Click any <span className="text-purple-300 font-semibold">module card</span> to inspect files & calls
                                        </span>
                                    </div>

                                    <div className="flex flex-wrap items-center gap-1 rounded-xl border border-white/10 bg-slate-950/90 backdrop-blur-md p-1 pointer-events-auto shadow-xl">
                                        {layers.map(layer => {
                                            const count = layer === 'All'
                                                ? graphData?.nodes?.length || 0
                                                : graphData?.nodes?.filter(n => n.layer === layer || n.layer?.includes(layer)).length || 0;
                                            return (
                                                <button
                                                    key={layer}
                                                    onClick={() => setSelectedLayer(layer)}
                                                    className={`rounded-lg px-2.5 py-1 text-[10px] font-mono font-medium transition-all ${
                                                        selectedLayer === layer
                                                            ? 'bg-purple-600 text-white shadow-md shadow-purple-900/50'
                                                            : 'text-slate-400 hover:bg-white/5 hover:text-slate-200'
                                                    }`}
                                                >
                                                    {layer} ({count})
                                                </button>
                                            );
                                        })}
                                    </div>
                                </div>

                                {/* Node detail side panel */}
                                <AnimatePresence>
                                    {selectedNodeId && (
                                        <ModulePanel
                                            nodeId={selectedNodeId}
                                            graphData={graphData}
                                            onClose={() => setSelectedNodeId(null)}
                                            onOpenFile={handleOpenFile}
                                        />
                                    )}
                                </AnimatePresence>

                                <ReactFlowProvider>
                                    <GraphView
                                        rawNodes={filteredNodes}
                                        rawEdges={filteredEdges}
                                        onNodeClick={handleNodeClick}
                                        diagramType="architecture"
                                    />
                                </ReactFlowProvider>
                            </div>

                            {/* Legend + actions */}
                            <div className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
                                <Legend />
                                <button
                                    onClick={handleClear}
                                    className="flex items-center gap-2 rounded-xl border border-white/10 bg-white/5 px-4 py-2 text-xs font-medium text-slate-300 transition-colors hover:bg-white/10 hover:text-white self-start sm:self-auto"
                                >
                                    <Search size={13} /> Analyze another repo
                                </button>
                            </div>
                        </motion.div>
                    )}
                </AnimatePresence>
            </div>
        </DashboardLayout>
    );
}

export default ArchitectureDiagramPage;
