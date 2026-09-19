import { useState, useMemo } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { History, Search, X, GitBranch, Star, Trash2, ArrowUpRight } from 'lucide-react';

function formatDate(iso) {
    if (!iso) return '';
    try {
        const d = new Date(iso);
        return d.toLocaleDateString('en-US', { month: 'short', day: 'numeric', year: 'numeric' });
    } catch {
        return '';
    }
}

function formatNum(n) {
    if (n == null) return '0';
    if (n >= 1000) return `${(n / 1000).toFixed(1)}k`;
    return String(n);
}

export default function DiagramHistoryDrawer({
    isOpen,
    onClose,
    history = [],
    onSelectRepo,
    onDeleteItem,
    accentColor = '#5227FF',
    title = 'Diagram Analysis History'
}) {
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
                            <div
                                className="grid h-8 w-8 place-items-center rounded-xl border"
                                style={{
                                    backgroundColor: `${accentColor}18`,
                                    borderColor: `${accentColor}40`
                                }}
                            >
                                <History className="h-4 w-4" style={{ color: accentColor }} />
                            </div>
                            <div>
                                <h3 className="text-base font-bold text-white">{title}</h3>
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
                            className="w-full rounded-xl border border-white/10 bg-white/5 py-2 pl-9 pr-8 text-xs text-white placeholder:text-slate-500 focus:outline-none focus:ring-1 transition-all"
                            style={{ focusRingColor: accentColor }}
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
                                {searchQuery ? 'No matching repositories found.' : 'No diagram history available yet.'}
                            </div>
                        ) : (
                            filtered.map(item => (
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
                                            <div
                                                className="grid h-9 w-9 place-items-center rounded-xl border border-white/10 bg-white/5 shrink-0"
                                            >
                                                <GitBranch className="h-4 w-4" style={{ color: accentColor }} />
                                            </div>
                                        )}

                                        <div className="min-w-0 flex-1">
                                            <div className="flex items-center gap-2">
                                                <p className="text-xs font-semibold text-white group-hover:text-cyan-300 transition-colors truncate">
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
                                                {item.techStack && item.techStack.length > 0 && (
                                                    <>
                                                        <span>&middot;</span>
                                                        <span className="truncate max-w-[120px] text-slate-500">{item.techStack.slice(0, 2).join(', ')}</span>
                                                    </>
                                                )}
                                            </div>
                                        </div>
                                    </div>

                                    <div className="flex items-center gap-2 ml-3 shrink-0">
                                        <button
                                            onClick={() => {
                                                onSelectRepo(item.repoUrl);
                                                onClose();
                                            }}
                                            title="Load diagram"
                                            className="rounded-lg p-1.5 text-slate-400 hover:text-white hover:bg-white/10 transition-colors"
                                        >
                                            <ArrowUpRight className="h-4 w-4" />
                                        </button>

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
                            ))
                        )}
                    </div>
                </motion.div>
            </div>
        </AnimatePresence>
    );
}
