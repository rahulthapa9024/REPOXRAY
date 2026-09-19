import { useState, useCallback, useRef, useEffect } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import {
    Network, Search, X, AlertCircle, GitBranch,
    FileCode2, Package, Loader2, Zap, Link,
    FolderOpen, Info, History, RefreshCw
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

/* ─── Stats bar ─── */
function StatChip({ label, value, color }) {
    return (
        <div className="flex items-center gap-2 rounded-xl border border-white/8 bg-white/5 px-4 py-2.5">
            <span className="h-2 w-2 rounded-full" style={{ background: color, boxShadow: `0 0 6px ${color}` }} />
            <div>
                <p className="text-[10px] text-slate-500 uppercase tracking-wider">{label}</p>
                <p className="text-sm font-semibold text-white">{value.toLocaleString()}</p>
            </div>
        </div>
    );
}

/* ─── Legend ─── */
function Legend() {
    const items = [
        { color: '#22d3ee', label: 'Source file', border: '#22d3ee' },
        { color: '#fbbf24', label: 'External package', border: '#fbbf24' },
        { color: '#f87171', label: 'Unresolved import', border: '#f87171' },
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

/* ─── Node detail panel ─── */
function NodePanel({ nodeId, graphData, onClose, onOpenCode }) {
    if (!nodeId || !graphData) return null;
    const node = graphData.nodes.find(n => n.id === nodeId);
    if (!node) return null;

    const incoming = graphData.edges.filter(e => e.target === nodeId).map(e => e.source);
    const outgoing = graphData.edges.filter(e => e.source === nodeId).map(e => e.target);
    const isFile = node.type === 'file';

    return (
        <motion.div
            key={nodeId}
            initial={{ opacity: 0, x: 16 }}
            animate={{ opacity: 1, x: 0 }}
            exit={{ opacity: 0, x: 16 }}
            className="absolute top-4 right-4 z-20 w-80 rounded-2xl border border-white/10 bg-slate-950/95 backdrop-blur-xl shadow-2xl overflow-hidden"
        >
            <div className="flex items-center justify-between gap-2 border-b border-white/8 bg-white/5 px-4 py-3">
                <div className="flex items-center gap-2 min-w-0">
                    <FileCode2 size={14} className="text-cyan-400 shrink-0" />
                    <span className="text-xs font-semibold text-white truncate">{node.label}</span>
                </div>
                <button
                    onClick={onClose}
                    className="shrink-0 rounded-lg p-1 text-slate-400 hover:bg-white/10 hover:text-white transition-colors"
                >
                    <X size={14} />
                </button>
            </div>
            <div className="p-4 space-y-4 text-xs">
                {isFile && (
                    <button
                        onClick={() => onOpenCode(node.id, node)}
                        className="w-full flex items-center justify-center gap-2 rounded-xl border border-cyan-500/40 bg-cyan-500/15 py-2.5 px-3 font-semibold text-cyan-300 hover:bg-cyan-500/25 hover:border-cyan-500/60 transition-all shadow-lg shadow-cyan-950/40"
                    >
                        <FileCode2 size={14} /> View Full File & Contents
                    </button>
                )}
                <div>
                    <p className="mb-1 font-mono text-[10px] uppercase tracking-widest text-slate-500">Full path</p>
                    <p className="font-mono text-slate-300 break-all">{node.id}</p>
                </div>
                <div>
                    <p className="mb-1.5 font-mono text-[10px] uppercase tracking-widest text-slate-500 flex items-center gap-1">
                        <Link size={10} /> Imports from ({outgoing.length})
                    </p>
                    {outgoing.length === 0
                        ? <p className="text-slate-500 italic">No outgoing imports</p>
                        : (
                            <ul className="space-y-1 max-h-28 overflow-y-auto">
                                {outgoing.map(id => (
                                    <li key={id} className="truncate rounded-lg bg-white/5 px-2 py-1 font-mono text-slate-300">{id}</li>
                                ))}
                            </ul>
                        )
                    }
                </div>
                <div>
                    <p className="mb-1.5 font-mono text-[10px] uppercase tracking-widest text-slate-500 flex items-center gap-1">
                        <Link size={10} /> Imported by ({incoming.length})
                    </p>
                    {incoming.length === 0
                        ? <p className="text-slate-500 italic">Not imported by any file</p>
                        : (
                            <ul className="space-y-1 max-h-28 overflow-y-auto">
                                {incoming.map(id => (
                                    <li key={id} className="truncate rounded-lg bg-white/5 px-2 py-1 font-mono text-slate-300">{id}</li>
                                ))}
                            </ul>
                        )
                    }
                </div>
            </div>
        </motion.div>
    );
}

/* ─── Loading animation ─── */
function LoadingView({ repoName }) {
    const steps = [
        'Cloning repository…',
        'Scanning source files…',
        'Parsing AST import declarations…',
        'Building graph relationships…',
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
                    className="absolute inset-0 rounded-full border-2 border-transparent border-t-[#5227FF]"
                    animate={{ rotate: 360 }}
                    transition={{ duration: 1, repeat: Infinity, ease: 'linear' }}
                />
                <div className="absolute inset-0 flex items-center justify-center">
                    <Network size={22} className="text-[#A6C8FF]" />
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
                    Large repos may take up to 30 seconds
                </p>
            </div>
        </motion.div>
    );
}

/* ─── Main Page ─── */
function DependencyGraphPage({ user }) {
    const { getToken } = useAuth();
    const [url, setUrl] = useState('');
    const [status, setStatus] = useState('idle'); // idle | loading | done | error
    const [graphData, setGraphData] = useState(null);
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

            // The dependency graph lives in data.diagrams.dependency (or data.diagramData)
            const dep = data.diagrams?.dependency || data.diagramData;
            if (!dep || !dep.nodes) {
                throw new Error('No dependency data returned from server.');
            }

            setGraphData(dep);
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
        setSelectedNodeId(null);
        setActiveCodeViewer(null);
        setErrorMsg('');
        setRepoName('');
        setClonedTo(null);
        setTimeout(() => inputRef.current?.focus(), 50);
    };

    const handleNodeClick = useCallback(async (nodeId, nodeData) => {
        setSelectedNodeId(nodeId);

        const node = graphData?.nodes?.find(n => n.id === nodeId);
        if (!node || node.type !== 'file') return;

        let content = nodeData?.content || node?.content || null;

        setActiveCodeViewer({ filePath: nodeId, content });

        if (content === null && clonedTo) {
            try {
                const res = await fetch(`${API_URL}/api/file`, {
                    method: 'POST',
                    headers: { 'Content-Type': 'application/json' },
                    body: JSON.stringify({ repoPath: clonedTo, filePath: nodeId }),
                });
                const fileRes = await res.json();
                if (fileRes.success) {
                    setActiveCodeViewer({ filePath: nodeId, content: fileRes.content });
                } else {
                    setActiveCodeViewer({ filePath: nodeId, content: `// Error loading file content: ${fileRes.error}` });
                }
            } catch (err) {
                setActiveCodeViewer({ filePath: nodeId, content: `// Error loading file content: ${err.message}` });
            }
        }
    }, [graphData, clonedTo]);

    const fileNodes = graphData?.nodes?.filter(n => n.type === 'file')?.length ?? 0;
    const depNodes  = graphData?.nodes?.filter(n => n.type === 'dependency')?.length ?? 0;
    const edgeCount = graphData?.edges?.length ?? 0;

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
                    accentColor="#5227FF"
                    title="Dependency Graph History"
                />

                {/* ── Header ── */}
                <div className="mb-8">
                    <p className="font-mono text-[11px] font-semibold uppercase tracking-[0.2em] text-[#5227FF]">
                        Workspace / Dependency Graph
                    </p>
                    <h1 className="mt-2 text-2xl font-bold tracking-tight text-white">
                        Dependency Graph
                    </h1>
                    <p className="mt-1 text-sm text-slate-400">
                        Visualise every import relationship in your repository as an interactive,
                        zoomed-in node graph. Click any file node to view its full source code.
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
                                className="w-full rounded-xl border border-white/10 bg-white/5 py-3 pl-10 pr-10 text-sm text-white placeholder:text-slate-500 backdrop-blur-xl focus:border-[#5227FF]/50 focus:outline-none focus:ring-1 focus:ring-[#5227FF]/30 disabled:opacity-50 transition-all"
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
                                className="flex-1 sm:flex-initial flex items-center justify-center gap-2 rounded-xl border border-[#5227FF]/40 bg-[#5227FF]/15 px-6 py-3 text-sm font-semibold text-[#A6C8FF] transition-all hover:bg-[#5227FF]/25 hover:border-[#5227FF]/60 disabled:cursor-not-allowed disabled:opacity-40"
                            >
                                {status === 'loading'
                                    ? <><Loader2 className="h-4 w-4 animate-spin" /> Analyzing…</>
                                    : <><Network className="h-4 w-4" /> Build Graph</>
                                }
                            </button>

                            {/* History Drawer Trigger Button */}
                            <button
                                type="button"
                                onClick={() => setIsHistoryOpen(true)}
                                className="flex items-center justify-center gap-2 rounded-xl border border-white/10 bg-white/5 px-4 py-3 text-xs font-semibold text-slate-300 hover:bg-white/10 hover:text-white transition-all shrink-0"
                                title="Open Graph History"
                            >
                                <History className="h-4 w-4 text-[#A6C8FF]" />
                                <span className="hidden md:inline">History</span>
                                {history.length > 0 && (
                                    <span className="rounded-full bg-white/10 px-1.5 py-0.5 text-[10px] font-mono text-[#A6C8FF]">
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
                                <Network className="h-7 w-7" style={{ color: '#5227FF' }} />
                            </div>
                            <div>
                                <p className="font-semibold text-slate-300">
                                    Enter a GitHub repository URL above
                                </p>
                                <p className="mt-1 text-sm text-slate-500">
                                    We'll clone it, parse every import, and render the full dependency graph
                                </p>
                            </div>

                            {/* Feature chips */}
                            <div className="mt-1 grid grid-cols-2 gap-2 text-left sm:grid-cols-3">
                                {[
                                    { icon: FileCode2, label: 'JS / TS / JSX / TSX' },
                                    { icon: Package,   label: 'npm packages' },
                                    { icon: Zap,       label: 'Circular detection' },
                                ].map(({ icon: Icon, label }) => (
                                    <div key={label} className="flex items-center gap-2 rounded-lg border border-white/8 bg-white/3 px-3 py-2">
                                        <Icon className="h-3.5 w-3.5 shrink-0" style={{ color: '#A6C8FF' }} />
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
                                accentColor="#5227FF"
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
                                        <FolderOpen size={16} className="text-[#A6C8FF]" />
                                        <span className="font-mono text-sm font-bold text-white">{repoName}</span>
                                    </div>
                                    <p className="mt-0.5 font-mono text-[10px] text-slate-500 truncate max-w-xs">
                                        {url}
                                    </p>
                                </div>
                                <div className="flex flex-wrap items-center gap-2.5">
                                    <StatChip label="Source files"   value={fileNodes} color="#22d3ee" />
                                    <StatChip label="Ext. packages"  value={depNodes}  color="#fbbf24" />
                                    <StatChip label="Import edges"   value={edgeCount} color="#818cf8" />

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

                                {/* Toolbar overlay */}
                                <div className="absolute top-3 left-3 z-10 flex items-center gap-2">
                                    <div className="flex items-center gap-1.5 rounded-xl border border-white/10 bg-slate-950/80 backdrop-blur-md px-3 py-2">
                                        <Info size={12} className="text-slate-500" />
                                        <span className="text-[11px] text-slate-400">
                                            Click any <span className="text-cyan-400 font-medium">file node</span> to open full code & contents
                                        </span>
                                    </div>
                                </div>

                                {/* Node detail side panel */}
                                <AnimatePresence>
                                    {selectedNodeId && (
                                        <NodePanel
                                            nodeId={selectedNodeId}
                                            graphData={graphData}
                                            onClose={() => setSelectedNodeId(null)}
                                            onOpenCode={handleNodeClick}
                                        />
                                    )}
                                </AnimatePresence>

                                <ReactFlowProvider>
                                    <GraphView
                                        rawNodes={graphData.nodes}
                                        rawEdges={graphData.edges}
                                        onNodeClick={handleNodeClick}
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

export default DependencyGraphPage;
