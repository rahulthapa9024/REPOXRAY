import React, { useState, useEffect } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { useAuth } from '@clerk/clerk-react';
import { 
    Network, 
    Layers, 
    Microscope, 
    ArrowRight, 
    Terminal, 
    GitBranch, 
    Cpu,
    Dna,
    ArrowUpRight,
    Sparkles,
    HeartPulse,
    Clock,
    Star
} from 'lucide-react';
import DashboardLayout from '../components/DashboardLayout';
import Lightfall from '../components/Lightfall';
import { navigate } from '../lib/navigation';

const API_URL = import.meta.env.VITE_API_URL || 'http://localhost:3000';

const FEATURES = [
    {
        id: 'overview',
        path: '/home/overview',
        label: 'Source Overview',
        artifact: 'overview.map',
        description: 'Deep-scan your stack. Automatic detection of frameworks, languages, and entry points.',
        icon: Microscope,
        color: '#A6C8FF',
        badge: 'Core Scan',
        stats: 'Active Scan',
    },
    {
        id: 'quality',
        path: '/home/quality',
        label: 'Code Quality & AI Audit',
        artifact: 'quality.audit',
        description: 'Heuristic & Gemini AI audit. Track 6 quality pillars, tech debt index, and refactoring roadmap.',
        icon: HeartPulse,
        color: '#FF9FFC',
        badge: 'AI-Powered',
        stats: 'Gemini 3.6',
    },
    {
        id: 'dependency',
        path: '/home/dependency',
        label: 'Dependency Graph',
        artifact: 'dependency.graph',
        description: 'Interactive mapping of module relationships. Trace imports and identify circular logic.',
        icon: Network,
        color: '#5227FF',
        badge: 'Visualizer',
        stats: 'Real-time',
    },
    {
        id: 'architecture',
        path: '/home/architecture',
        label: 'System Architecture',
        artifact: 'architecture.sys',
        description: 'High-level abstraction of services and folders. See how your logic layers actually stack.',
        icon: Layers,
        color: '#FF9FFC',
        badge: 'System Flow',
        stats: 'Visualized',
    },
    {
        id: 'uml',
        path: '/home/uml',
        label: 'Logic Flow & Classes',
        artifact: 'classes.uml',
        description: 'Auto-generated class diagrams and inheritance chains synced with repository commits.',
        icon: Dna,
        color: '#A6C8FF',
        badge: 'UML Engine',
        stats: 'Static AST',
    },
];

const listVariants = {
    show: { transition: { staggerChildren: 0.06 } },
};

const rowVariants = {
    hidden: { opacity: 0, y: 12 },
    show: { opacity: 1, y: 0, transition: { duration: 0.38, ease: 'easeOut' } },
};

function FeatureRow({ feature }) {
    const Icon = feature.icon;
    const [hovered, setHovered] = useState(false);

    return (
        <motion.div
            variants={rowVariants}
            onMouseEnter={() => setHovered(true)}
            onMouseLeave={() => setHovered(false)}
            onClick={() => navigate(feature.path)}
            className="group relative flex items-center gap-4 sm:gap-5 rounded-2xl border border-white/10 bg-slate-950/45 backdrop-blur-xl p-4 sm:px-5 sm:py-4 transition-all duration-300 cursor-pointer hover:border-white/20 hover:bg-slate-900/60 hover:shadow-[0_8px_32px_rgba(82,39,255,0.16)]"
        >
            {/* Ambient hover spotlight */}
            <AnimatePresence>
                {hovered && (
                    <motion.div
                        initial={{ opacity: 0 }}
                        animate={{ opacity: 1 }}
                        exit={{ opacity: 0 }}
                        className="absolute inset-0 z-0 rounded-2xl pointer-events-none"
                        style={{
                            background: `radial-gradient(600px circle at var(--mouse-x) var(--mouse-y), ${feature.color}14, transparent 60%)`,
                        }}
                    />
                )}
            </AnimatePresence>

            {/* Icon */}
            <div
                className="relative z-10 flex h-12 w-12 shrink-0 items-center justify-center rounded-xl border transition-all duration-300 group-hover:scale-105"
                style={{
                    borderColor: `${feature.color}35`,
                    background: `${feature.color}10`,
                    boxShadow: hovered ? `0 0 24px ${feature.color}25` : 'none',
                }}
            >
                <Icon size={22} style={{ color: feature.color }} />
            </div>

            {/* Text */}
            <div className="relative z-10 flex-1 min-w-0">
                <div className="flex items-center gap-2.5 flex-wrap">
                    <span className="text-sm font-semibold text-white group-hover:text-white transition-colors">
                        {feature.label}
                    </span>
                    {feature.badge && (
                        <span
                            className="rounded-full border px-2 py-0.5 text-[9px] font-bold tracking-wider uppercase font-mono"
                            style={{
                                borderColor: `${feature.color}40`,
                                background: `${feature.color}15`,
                                color: feature.color
                            }}
                        >
                            {feature.badge}
                        </span>
                    )}
                </div>
                <p className="mt-1 text-xs leading-relaxed text-slate-400 group-hover:text-slate-300 transition-colors line-clamp-1 sm:line-clamp-none">
                    {feature.description}
                </p>
            </div>

            {/* Right side: artifact + status + arrow */}
            <div className="relative z-10 flex shrink-0 items-center gap-3 sm:gap-4">
                <div className="hidden sm:flex flex-col items-end gap-1 font-mono">
                    <span className="text-[10px] uppercase tracking-widest text-slate-500">
                        {feature.artifact}
                    </span>
                    <div className="flex items-center gap-1.5">
                        <span
                            className="h-1.5 w-1.5 rounded-full"
                            style={{
                                background: feature.color,
                                boxShadow: `0 0 8px ${feature.color}`,
                            }}
                        />
                        <span className="text-[10px] text-slate-400">
                            {feature.stats}
                        </span>
                    </div>
                </div>

                <div className="flex h-8 w-8 items-center justify-center rounded-xl border border-white/10 bg-white/5 text-white/50 transition-all duration-200 group-hover:bg-white/10 group-hover:text-white group-hover:translate-x-0.5">
                    <ArrowRight size={14} />
                </div>
            </div>
        </motion.div>
    );
}

function DashboardHomePage({ user }) {
    const { getToken } = useAuth();
    const [recentQuality, setRecentQuality] = useState([]);
    const firstName = user?.firstName || user?.primaryEmailAddress?.emailAddress?.split('@')[0] || 'Operator';

    useEffect(() => {
        const loadRecent = async () => {
            try {
                const token = await getToken();
                if (!token) return;
                const res = await fetch(`${API_URL}/api/quality/history`, {
                    headers: { Authorization: `Bearer ${token}` }
                });
                const data = await res.json();
                if (res.ok && data.success && Array.isArray(data.history)) {
                    setRecentQuality(data.history.slice(0, 4));
                }
            } catch {
                /* ignore fetch errors on dashboard load */
            }
        };
        loadRecent();
    }, [getToken]);

    const handleMouseMove = (e) => {
        const cards = document.getElementsByClassName('group');
        for (const card of cards) {
            const rect = card.getBoundingClientRect();
            card.style.setProperty('--mouse-x', `${e.clientX - rect.left}px`);
            card.style.setProperty('--mouse-y', `${e.clientY - rect.top}px`);
        }
    };

    return (
        <DashboardLayout user={user} fullWidth>
            <div
                className="relative min-h-screen w-full overflow-hidden"
                style={{ background: '#020617' }}
                onMouseMove={handleMouseMove}
            >
                {/* ── Lightfall background ── */}
                <div className="fixed inset-0 z-0 pointer-events-none">
                    <Lightfall
                        colors={['#A6C8FF', '#5227FF', '#FF9FFC']}
                        backgroundColor="#020617"
                        speed={0.3}
                        streakCount={3}
                        streakWidth={1.2}
                        streakLength={1.3}
                        glow={1.5}
                        density={0.5}
                        opacity={0.55}
                        backgroundGlow={0.4}
                    />
                </div>

                {/* Gradient overlay */}
                <div
                    className="pointer-events-none fixed inset-0 z-0"
                    style={{
                        background:
                            'linear-gradient(180deg, rgba(2,6,23,0.15) 0%, rgba(2,6,23,0.55) 45%, rgba(2,6,23,0.92) 100%)',
                    }}
                />

                {/* ── Content ── */}
                <div className="relative z-10 mx-auto w-full max-w-6xl px-5 py-10 lg:px-8">

                    {/* Page Header */}
                    <header className="mb-8 flex flex-col sm:flex-row sm:items-end sm:justify-between gap-4">
                        <div>
                            <motion.p
                                initial={{ opacity: 0, x: -8 }}
                                animate={{ opacity: 1, x: 0 }}
                                className="font-mono text-[11px] font-semibold uppercase tracking-[0.2em] flex items-center gap-2 text-[#A6C8FF]"
                            >
                                <Terminal size={12} />
                                Workspace / Dashboard
                            </motion.p>

                            <motion.h1
                                initial={{ opacity: 0, y: 8 }}
                                animate={{ opacity: 1, y: 0 }}
                                transition={{ delay: 0.07 }}
                                className="mt-2 text-3xl font-extrabold tracking-tight bg-clip-text text-transparent lg:text-4xl"
                                style={{ backgroundImage: 'linear-gradient(to right, #ffffff, #c7d6ff, #A6C8FF)' }}
                            >
                                Repository X‑Ray
                            </motion.h1>

                            <motion.p
                                initial={{ opacity: 0, y: 8 }}
                                animate={{ opacity: 1, y: 0 }}
                                transition={{ delay: 0.12 }}
                                className="mt-2 text-sm leading-relaxed text-slate-400"
                            >
                                Welcome back, <span className="text-white font-medium">{firstName}</span>. Run an AST code scan or AI quality audit.
                            </motion.p>
                        </div>

                        {/* Status Ticker Badges */}
                        <motion.div
                            initial={{ opacity: 0 }}
                            animate={{ opacity: 1 }}
                            transition={{ delay: 0.15 }}
                            className="flex items-center gap-2 font-mono text-[11px]"
                        >
                            <span className="flex items-center gap-1.5 rounded-full border border-emerald-500/30 bg-emerald-500/10 px-3 py-1 text-emerald-400">
                                <span className="h-1.5 w-1.5 rounded-full bg-emerald-400 animate-pulse" />
                                AI Engine Online
                            </span>
                            <span className="hidden sm:inline-flex rounded-full border border-white/10 bg-white/5 px-3 py-1 text-slate-400">
                                v2.0 Live
                            </span>
                        </motion.div>
                    </header>

                    {/* ── Hero Dual Action Card ── */}
                    <motion.div
                        initial={{ opacity: 0, y: 12 }}
                        animate={{ opacity: 1, y: 0 }}
                        transition={{ delay: 0.18 }}
                        className="group mb-6 relative overflow-hidden rounded-2xl border border-white/10 bg-slate-950/50 backdrop-blur-xl p-6 sm:p-7 transition-all duration-300 hover:border-white/20 hover:shadow-[0_8px_40px_rgba(82,39,255,0.18)]"
                    >
                        {/* Decorative background icon */}
                        <div
                            className="absolute -bottom-8 -right-8 transition-transform duration-700 group-hover:-rotate-12 group-hover:scale-110 pointer-events-none"
                            style={{ color: 'rgba(82,39,255,0.08)' }}
                        >
                            <Cpu size={180} strokeWidth={1} />
                        </div>

                        <div className="relative z-10 flex flex-col sm:flex-row sm:items-center sm:justify-between gap-6">
                            <div className="flex items-start sm:items-center gap-4">
                                <div
                                    className="flex h-13 w-13 shrink-0 items-center justify-center rounded-2xl border border-[#A6C8FF]/30 bg-[#A6C8FF]/10 p-3 shadow-[0_0_24px_rgba(166,200,255,0.2)]"
                                >
                                    <Sparkles size={24} className="text-[#A6C8FF]" />
                                </div>
                                <div>
                                    <div className="flex items-center gap-2">
                                        <p className="font-mono text-[10px] font-bold uppercase tracking-widest text-[#A6C8FF]">
                                            Core Capabilities
                                        </p>
                                        <span className="rounded-full bg-emerald-500/20 px-2 py-0.5 text-[9px] font-bold text-emerald-400 font-mono">
                                            READY
                                        </span>
                                    </div>
                                    <h2 className="mt-1 text-xl font-bold text-white tracking-tight">
                                        Deep Repository Intelligence &amp; AI Quality Audit
                                    </h2>
                                    <p className="mt-1 text-xs text-slate-400 max-w-xl leading-relaxed">
                                        Scan architectures, dependencies, tech stacks, and evaluate maintainability signals and technical debt with Google Gemini AI.
                                    </p>
                                </div>
                            </div>

                            {/* Dual action buttons */}
                            <div className="flex items-center gap-3 shrink-0 flex-wrap">
                                <button
                                    onClick={() => navigate('/home/overview')}
                                    className="flex items-center gap-2 rounded-xl border border-white/15 bg-white/5 px-4 py-2.5 text-xs font-semibold text-white transition-all hover:bg-white/10 hover:border-white/30 active:scale-95"
                                >
                                    <Microscope size={14} className="text-[#A6C8FF]" />
                                    Source Overview
                                </button>
                                <button
                                    onClick={() => navigate('/home/quality')}
                                    className="flex items-center gap-2 rounded-xl bg-gradient-to-r from-[#FF9FFC] to-[#A6C8FF] px-5 py-2.5 text-xs font-bold text-slate-950 shadow-[0_0_24px_rgba(255,159,252,0.3)] transition-all hover:opacity-95 hover:shadow-[0_0_32px_rgba(255,159,252,0.45)] active:scale-95"
                                >
                                    <HeartPulse size={14} />
                                    Audit Quality
                                    <ArrowUpRight size={14} />
                                </button>
                            </div>
                        </div>
                    </motion.div>

                    {/* ── Recent Scans Shelf (if available) ── */}
                    {recentQuality.length > 0 && (
                        <motion.div
                            initial={{ opacity: 0, y: 10 }}
                            animate={{ opacity: 1, y: 0 }}
                            transition={{ delay: 0.22 }}
                            className="mb-6 rounded-2xl border border-white/10 bg-slate-950/40 backdrop-blur-xl p-5"
                        >
                            <div className="flex items-center justify-between mb-3">
                                <div className="flex items-center gap-2">
                                    <Clock size={14} className="text-[#FF9FFC]" />
                                    <span className="text-xs font-semibold uppercase tracking-wider text-slate-300 font-mono">
                                        Recent Quality Audits
                                    </span>
                                </div>
                                <button
                                    onClick={() => navigate('/home/quality')}
                                    className="text-xs font-medium text-[#FF9FFC] hover:underline"
                                >
                                    View All Audits &rarr;
                                </button>
                            </div>

                            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-3">
                                {recentQuality.map(repo => (
                                    <div
                                        key={repo._id || repo.repoUrl}
                                        onClick={() => navigate('/home/quality')}
                                        className="flex items-center gap-3 rounded-xl border border-white/8 bg-white/3 p-3 transition-all hover:bg-white/8 hover:border-white/15 cursor-pointer group"
                                    >
                                        {repo.githubMeta?.ownerAvatar ? (
                                            <img
                                                src={repo.githubMeta.ownerAvatar}
                                                alt={repo.repoName}
                                                className="h-8 w-8 rounded-lg border border-white/10 object-cover shrink-0"
                                            />
                                        ) : (
                                            <div className="grid h-8 w-8 place-items-center rounded-lg bg-white/5 border border-white/10 shrink-0">
                                                <GitBranch size={14} className="text-[#FF9FFC]" />
                                            </div>
                                        )}
                                        <div className="min-w-0 flex-1">
                                            <p className="text-xs font-semibold text-white group-hover:text-[#FF9FFC] transition-colors truncate">
                                                {repo.repoName}
                                            </p>
                                            <div className="flex items-center gap-2 mt-0.5">
                                                <span className="text-[10px] font-mono font-bold text-emerald-400">
                                                    {repo.overallScore} ({repo.grade})
                                                </span>
                                                {repo.githubMeta?.stars != null && (
                                                    <span className="flex items-center gap-0.5 text-[10px] text-amber-400 font-mono">
                                                        <Star size={10} className="fill-amber-400/20" />
                                                        {repo.githubMeta.stars}
                                                    </span>
                                                )}
                                            </div>
                                        </div>
                                    </div>
                                ))}
                            </div>
                        </motion.div>
                    )}

                    {/* ── Section Label ── */}
                    <div className="mb-3 px-1 flex items-center justify-between">
                        <span className="font-mono text-[10px] font-semibold uppercase tracking-[0.18em] text-slate-400">
                            Analysis Modules
                        </span>
                        <span className="text-[10px] font-mono text-slate-500">
                            {FEATURES.length} tools active
                        </span>
                    </div>

                    {/* ── Features List ── */}
                    <motion.div
                        variants={listVariants}
                        initial="hidden"
                        animate="show"
                        className="flex flex-col gap-2.5"
                    >
                        {FEATURES.map((feature) => (
                            <FeatureRow key={feature.id} feature={feature} />
                        ))}
                    </motion.div>

                    {/* ── Status Bar ── */}
                    <motion.div
                        initial={{ opacity: 0 }}
                        animate={{ opacity: 1 }}
                        transition={{ delay: 0.55 }}
                        className="mt-8 flex flex-wrap items-center justify-between gap-4 border-t border-white/5 pt-5 text-xs text-slate-500 font-mono"
                    >
                        <div className="flex items-center gap-3">
                            <span className="flex items-center gap-1.5 text-slate-400">
                                <span className="h-1.5 w-1.5 rounded-full bg-emerald-400" />
                                AST_PARSER_ACTIVE
                            </span>
                            <span className="text-slate-600">|</span>
                            <span className="flex items-center gap-1.5 text-[#FF9FFC]">
                                <Sparkles size={12} />
                                GEMINI_3.6_FLASH
                            </span>
                        </div>
                        <div>
                            USER: {firstName.toUpperCase()}
                        </div>
                    </motion.div>
                </div>
            </div>
        </DashboardLayout>
    );
}

export default DashboardHomePage;