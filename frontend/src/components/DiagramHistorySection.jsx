import { motion } from 'framer-motion';
import { History, GitBranch, Star, ArrowUpRight } from 'lucide-react';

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

export default function DiagramHistorySection({
    history = [],
    onSelectRepo,
    accentColor = '#5227FF',
    title = 'Recently Analyzed Repositories'
}) {
    if (!history || history.length === 0) return null;

    const displayItems = history.slice(0, 6);

    return (
        <div className="w-full max-w-4xl space-y-3 text-left mt-6">
            <div className="flex items-center gap-2">
                <History className="h-4 w-4" style={{ color: accentColor }} />
                <span className="text-xs font-semibold uppercase tracking-wider text-slate-300">{title}</span>
                <span className="rounded-full bg-white/8 px-2 py-0.5 text-[10px] text-slate-400 font-mono">
                    {history.length}
                </span>
            </div>

            <div className="grid grid-cols-1 gap-2.5 sm:grid-cols-2">
                {displayItems.map((item) => (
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
                            <div
                                className="grid h-9 w-9 place-items-center rounded-xl border border-white/10 bg-white/5 shrink-0"
                            >
                                <GitBranch className="h-4 w-4" style={{ color: accentColor }} />
                            </div>
                        )}

                        <div className="min-w-0 flex-1">
                            <div className="flex items-center justify-between gap-1">
                                <p className="text-xs font-semibold text-white group-hover:text-cyan-300 transition-colors truncate">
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
                                    {item.techStack && item.techStack.length > 0
                                        ? item.techStack.slice(0, 3).join(', ')
                                        : `${item.totalFiles || 0} files`}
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
