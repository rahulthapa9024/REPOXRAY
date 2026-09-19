import { useState, useCallback, useRef, useEffect } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import {
    Activity, Search, X, AlertCircle, GitBranch,
    FileCode2, Loader2, Link,
    FolderOpen, Info, Code,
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
        { color: '#34d399', label: 'Class (<<class>>)', border: '#34d399' },
        { color: '#38bdf8', label: 'Interface (<<interface>>)', border: '#38bdf8' },
        { color: '#fbbf24', label: 'Component (<<component>>)', border: '#fbbf24' },
        { color: '#34d399', label: 'extends (Inheritance)', border: '#34d399', isLine: true, solid: true },
        { color: '#38bdf8', label: 'implements (Realization)', border: '#38bdf8', isLine: true, dashed: true },
    ];
    return (
        <div className="flex flex-wrap items-center gap-4">
            {items.map(({ color, label, border, isLine, dashed }) => (
                <div key={label} className="flex items-center gap-2">
                    {isLine ? (
                        <span
                            className="inline-block w-4 h-0.5"
                            style={{
                                background: dashed ? 'none' : color,
                                borderTop: dashed ? `2px dashed ${border}` : 'none'
                            }}
                        />
                    ) : (
                        <span
                            className="inline-block h-3 w-3 rounded-sm border"
                            style={{ background: `${color}20`, borderColor: border }}
                        />
                    )}
                    <span className="text-xs text-slate-400">{label}</span>
                </div>
            ))}
        </div>
    );
}

/* ─── UML Entity Slide-over Panel ─── */
function UmlEntityPanel({ nodeId, graphData, onClose, onOpenCode }) {
    if (!nodeId || !graphData) return null;
    const node = graphData.nodes?.find(n => n.id === nodeId);
    if (!node) return null;

    const raw = node.rawNode || node;
    const methods = raw.methods || [];
    const properties = raw.properties || [];
    const entityType = raw.entityType || 'class';
    const filePath = raw.filePath || (node.id.includes(':') ? node.id.split(':')[0] : null);

    const incoming = graphData.edges?.filter(e => e.target === nodeId).map(e => e.source) || [];
    const outgoing = graphData.edges?.filter(e => e.source === nodeId).map(e => e.target) || [];

    const badgeColor = entityType === 'interface'
        ? 'bg-sky-500/20 text-sky-300 border-sky-500/30'
        : entityType === 'component'
            ? 'bg-amber-500/20 text-amber-300 border-amber-500/30'
            : 'bg-emerald-500/20 text-emerald-300 border-emerald-500/30';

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
                    <div className="p-2 rounded-xl bg-emerald-500/15 border border-emerald-500/30 text-emerald-400">
                        <Activity size={18} />
                    </div>
                    <div className="min-w-0">
                        <span className="font-mono text-xs font-bold text-white truncate block">{raw.entityName || node.label}</span>
                        <span className={`inline-block mt-0.5 rounded border px-2 py-0.5 font-mono text-[10px] font-medium uppercase tracking-wider ${badgeColor}`}>
                            {raw.stereotype || `<<${entityType}>>`}
                        </span>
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
                {/* View Full Code Button */}
                {filePath && (
                    <button
                        onClick={() => onOpenCode(filePath, raw.content)}
                        className="w-full flex items-center justify-center gap-2 rounded-xl border border-emerald-500/40 bg-emerald-500/15 py-2.5 px-3 font-semibold text-emerald-300 hover:bg-emerald-500/25 hover:border-emerald-500/60 transition-all shadow-lg shadow-emerald-950/40"
                    >
                        <FileCode2 size={14} /> View File Code ({filePath.split('/').pop()})
                    </button>
                )}

                {/* Attributes / Properties */}
                <div>
                    <p className="mb-2 font-mono text-[10px] uppercase tracking-widest text-slate-400 font-semibold flex items-center gap-1.5">
                        Attributes & Properties ({properties.length})
                    </p>
                    {properties.length === 0 ? (
                        <p className="text-slate-500 italic">No declared public/private fields</p>
                    ) : (
                        <ul className="space-y-1 max-h-36 overflow-y-auto font-mono text-[11px] pr-1">
                            {properties.map((prop, idx) => (
                                <li key={idx} className="truncate rounded-lg bg-white/5 px-2.5 py-1 text-slate-300">
                                    {prop}
                                </li>
                            ))}
                        </ul>
                    )}
                </div>

                {/* Methods / Operations */}
                <div>
                    <p className="mb-2 font-mono text-[10px] uppercase tracking-widest text-slate-400 font-semibold flex items-center gap-1.5">
                        Methods & Operations ({methods.length})
                    </p>
                    {methods.length === 0 ? (
                        <p className="text-slate-500 italic">No explicit methods found</p>
                    ) : (
                        <ul className="space-y-1 max-h-40 overflow-y-auto font-mono text-[11px] pr-1">
                            {methods.map((method, idx) => (
                                <li key={idx} className="truncate rounded-lg bg-white/5 px-2.5 py-1 text-emerald-300/90">
                                    {method}
                                </li>
                            ))}
                        </ul>
                    )}
                </div>

                {/* Hierarchy / Relationships */}
                <div className="space-y-2 pt-2 border-t border-white/8">
                    <p className="font-mono text-[10px] uppercase tracking-widest text-slate-400 font-semibold flex items-center gap-1">
                        <Link size={10} className="text-emerald-400" /> Inheritance & Realization
                    </p>
                    {outgoing.length === 0 && incoming.length === 0 ? (
                        <p className="text-slate-500 italic text-[11px]">Standalone entity</p>
                    ) : (
                        <ul className="space-y-1">
                            {outgoing.map(id => (
                                <li key={id} className="truncate rounded-xl border border-white/8 bg-white/5 px-3 py-1.5 font-mono text-slate-300 text-xs">
                                    → extends / implements {id.split(':').pop()}
                                </li>
                            ))}
                            {incoming.map(id => (
                                <li key={id} className="truncate rounded-xl border border-white/8 bg-white/5 px-3 py-1.5 font-mono text-slate-300 text-xs">
                                    ← {id.split(':').pop()}
                                </li>
                            ))}
                        </ul>
                    )}
                </div>
            </div>
        </motion.div>
    );
}

/* ─── Loading animation ─── */
function LoadingView({ repoName }) {
    const steps = [
        'Cloning repository…',
        'Parsing AST class declarations…',
        'Extracting methods & interfaces…',
        'Building UML class diagram…',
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
                    className="absolute inset-0 rounded-full border-2 border-transparent border-t-[#34d399]"
                    animate={{ rotate: 360 }}
                    transition={{ duration: 1, repeat: Infinity, ease: 'linear' }}
                />
                <div className="absolute inset-0 flex items-center justify-center">
                    <Activity size={22} className="text-emerald-400" />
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
                    Extracting object structures & inheritance trees
                </p>
            </div>
        </motion.div>
    );
}

/* ─── Main Page ─── */
function UMLClassDiagramPage({ user }) {
    const { getToken } = useAuth();
    const [url, setUrl] = useState('');
    const [status, setStatus] = useState('idle'); // idle | loading | done | error
    const [graphData, setGraphData] = useState(null);
    const [selectedType, setSelectedType] = useState('All');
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

            const uml = data.diagrams?.uml;
            if (!uml || !uml.nodes) {
                throw new Error('No UML diagram data returned from server.');
            }

            setGraphData(uml);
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
        setSelectedType('All');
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

    const handleNodeClick = useCallback((nodeId) => {
        setSelectedNodeId(nodeId);
    }, []);

    const types = ['All', 'Classes', 'Interfaces', 'Components'];
    const filteredNodes = !graphData ? [] : selectedType === 'All'
        ? graphData.nodes
        : graphData.nodes.filter(n => {
            const raw = n.rawNode || n;
            const type = (raw.entityType || n.type || '').toLowerCase();
            const stereo = (raw.stereotype || n.label || '').toLowerCase();
            if (selectedType === 'Classes') return type === 'class' || stereo.includes('class');
            if (selectedType === 'Interfaces') return type === 'interface' || stereo.includes('interface');
            if (selectedType === 'Components') return type === 'component' || stereo.includes('component') || type === 'function';
            return true;
        });
    const filteredEdges = !graphData ? [] : selectedType === 'All'
        ? graphData.edges
        : graphData.edges.filter(e => filteredNodes.some(n => n.id === e.source) && filteredNodes.some(n => n.id === e.target));

    const classCount     = graphData?.nodes?.filter(n => (n.rawNode?.stereotype || n.stereotype || n.label || '').toLowerCase().includes('class')).length ?? 0;
    const interfaceCount = graphData?.nodes?.filter(n => (n.rawNode?.stereotype || n.stereotype || n.label || '').toLowerCase().includes('interface')).length ?? 0;
    const componentCount = graphData?.nodes?.filter(n => (n.rawNode?.stereotype || n.stereotype || n.label || '').toLowerCase().includes('component')).length ?? 0;
    const edgeCount      = graphData?.edges?.length ?? 0;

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
                    accentColor="#34d399"
                    title="UML Class Diagram History"
                />

                {/* ── Header ── */}
                <div className="mb-8">
                    <p className="font-mono text-[11px] font-semibold uppercase tracking-[0.2em] text-emerald-400">
                        Workspace / Logic Flow & Classes
                    </p>
                    <h1 className="mt-2 text-2xl font-bold tracking-tight text-white">
                        UML Class Diagram
                    </h1>
                    <p className="mt-1 text-sm text-slate-400">
                        Explore all classes, interfaces, and inheritance chains — auto-generated from repository ASTs. Click any UML node to view details & source code.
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
                                className="w-full rounded-xl border border-white/10 bg-white/5 py-3 pl-10 pr-10 text-sm text-white placeholder:text-slate-500 backdrop-blur-xl focus:border-emerald-500/50 focus:outline-none focus:ring-1 focus:ring-emerald-500/30 disabled:opacity-50 transition-all"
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
                                className="flex-1 sm:flex-initial flex items-center justify-center gap-2 rounded-xl border border-emerald-500/40 bg-emerald-500/15 px-6 py-3 text-sm font-semibold text-emerald-300 transition-all hover:bg-emerald-500/25 hover:border-emerald-500/60 disabled:cursor-not-allowed disabled:opacity-40"
                            >
                                {status === 'loading'
                                    ? <><Loader2 className="h-4 w-4 animate-spin" /> Analyzing…</>
                                    : <><Activity className="h-4 w-4" /> Build UML Diagram</>
                                }
                            </button>

                            {/* History Drawer Trigger Button */}
                            <button
                                type="button"
                                onClick={() => setIsHistoryOpen(true)}
                                className="flex items-center justify-center gap-2 rounded-xl border border-white/10 bg-white/5 px-4 py-3 text-xs font-semibold text-slate-300 hover:bg-white/10 hover:text-white transition-all shrink-0"
                                title="Open UML History"
                            >
                                <History className="h-4 w-4 text-emerald-400" />
                                <span className="hidden md:inline">History</span>
                                {history.length > 0 && (
                                    <span className="rounded-full bg-white/10 px-1.5 py-0.5 text-[10px] font-mono text-emerald-400">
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
                                <Activity className="h-7 w-7 text-emerald-400" />
                            </div>
                            <div>
                                <p className="font-semibold text-slate-300">
                                    Enter a GitHub repository URL above
                                </p>
                                <p className="mt-1 text-sm text-slate-500">
                                    We'll parse classes, interfaces, and methods into a full UML class diagram
                                </p>
                            </div>

                            {/* Feature chips */}
                            <div className="mt-1 grid grid-cols-2 gap-2 text-left sm:grid-cols-3">
                                {[
                                    { icon: Activity,  label: 'Classes & Interfaces' },
                                    { icon: Code,      label: 'Method signatures' },
                                    { icon: FileCode2, label: 'Source code inspection' },
                                ].map(({ icon: Icon, label }) => (
                                    <div key={label} className="flex items-center gap-2 rounded-lg border border-white/8 bg-white/3 px-3 py-2">
                                        <Icon className="h-3.5 w-3.5 shrink-0 text-emerald-400" />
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
                                accentColor="#34d399"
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
                                        <FolderOpen size={16} className="text-emerald-400" />
                                        <span className="font-mono text-sm font-bold text-white">{repoName}</span>
                                    </div>
                                    <p className="mt-0.5 font-mono text-[10px] text-slate-500 truncate max-w-xs">
                                        {url}
                                    </p>
                                </div>
                                <div className="flex flex-wrap items-center gap-2.5">
                                    <StatChip label="Total Entities" value={graphData.nodes?.length || 0} color="#34d399" />
                                    <StatChip label="Classes"        value={classCount} color="#34d399" />
                                    <StatChip label="Interfaces"     value={interfaceCount} color="#38bdf8" />
                                    <StatChip label="Components"     value={componentCount} color="#fbbf24" />
                                    <StatChip label="UML Edges"      value={edgeCount}  color="#818cf8" />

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

                                {/* Toolbar overlay with Entity Filters */}
                                <div className="absolute top-3 left-3 right-3 z-10 flex flex-wrap items-center justify-between gap-2 pointer-events-none">
                                    <div className="flex items-center gap-1.5 rounded-xl border border-white/10 bg-slate-950/90 backdrop-blur-md px-3 py-1.5 pointer-events-auto shadow-xl">
                                        <Info size={12} className="text-emerald-400" />
                                        <span className="text-[11px] text-slate-300">
                                            Click any <span className="text-emerald-300 font-semibold">UML class / interface</span> to inspect members
                                        </span>
                                    </div>

                                    <div className="flex flex-wrap items-center gap-1 rounded-xl border border-white/10 bg-slate-950/90 backdrop-blur-md p-1 pointer-events-auto shadow-xl">
                                        {types.map(t => {
                                            let count = graphData?.nodes?.length || 0;
                                            if (t === 'Classes') count = classCount;
                                            else if (t === 'Interfaces') count = interfaceCount;
                                            else if (t === 'Components') count = componentCount;

                                            return (
                                                <button
                                                    key={t}
                                                    onClick={() => setSelectedType(t)}
                                                    className={`rounded-lg px-2.5 py-1 text-[10px] font-mono font-medium transition-all ${
                                                        selectedType === t
                                                            ? 'bg-emerald-600 text-white shadow-md shadow-emerald-900/50'
                                                            : 'text-slate-400 hover:bg-white/5 hover:text-slate-200'
                                                    }`}
                                                >
                                                    {t} ({count})
                                                </button>
                                            );
                                        })}
                                    </div>
                                </div>

                                {/* Node detail side panel */}
                                <AnimatePresence>
                                    {selectedNodeId && (
                                        <UmlEntityPanel
                                            nodeId={selectedNodeId}
                                            graphData={graphData}
                                            onClose={() => setSelectedNodeId(null)}
                                            onOpenCode={handleOpenFile}
                                        />
                                    )}
                                </AnimatePresence>

                                <ReactFlowProvider>
                                    <GraphView
                                        rawNodes={filteredNodes}
                                        rawEdges={filteredEdges}
                                        onNodeClick={handleNodeClick}
                                        diagramType="uml"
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

export default UMLClassDiagramPage;
