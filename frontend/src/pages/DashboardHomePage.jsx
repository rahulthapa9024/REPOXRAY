import React, { useState } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { 
    Network, 
    Layers, 
    Zap, 
    Microscope, 
    ArrowRight, 
    Terminal, 
    FileCode2, 
    GitBranch, 
    Cpu,
    Dna,
    ArrowUpRight,
} from 'lucide-react';
import DashboardLayout from '../components/DashboardLayout';
import Lightfall from '../components/Lightfall';
import { navigate } from '../lib/navigation';

const FEATURES = [
    {
        id: 'overview',
        path: '/home/overview',
        label: 'Source Overview',
        artifact: 'overview.map',
        description: 'Deep-scan your stack. Automatic detection of frameworks, languages, and entry points.',
        icon: Microscope,
        color: '#A6C8FF',
        stats: 'Active Scan',
    },
    {
        id: 'dependency',
        path: '/home/dependency',
        label: 'Dependency Graph',
        artifact: 'dependency.graph',
        description: 'Interactive mapping of every module relationship. Trace imports and identify circular logic.',
        icon: Network,
        color: '#5227FF',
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
        stats: 'Visualized',
    },
    {
        id: 'uml',
        path: '/home/uml',
        label: 'Logic Flow',
        artifact: 'classes.uml',
        description: 'Auto-generated class diagrams and inheritance chains that stay synced with your latest commit.',
        icon: Dna,
        color: '#A6C8FF',
        stats: 'Static Analysis',
    },
    {
        id: 'quality',
        path: '/home/quality',
        label: 'Code Quality',
        artifact: 'quality.diff',
        description: 'Identify technical debt hotspots and complexity spikes before they hit production.',
        icon: Zap,
        color: '#FF9FFC',
        comingSoon: true,
        stats: 'Queued',
    },
];

const listVariants = {
    show: { transition: { staggerChildren: 0.07 } },
};

const rowVariants = {
    hidden: { opacity: 0, x: -16 },
    show: { opacity: 1, x: 0, transition: { duration: 0.38, ease: 'easeOut' } },
};

function FeatureRow({ feature }) {
    const Icon = feature.icon;
    const [hovered, setHovered] = useState(false);

    return (
        <motion.div
            variants={rowVariants}
            onMouseEnter={() => setHovered(true)}
            onMouseLeave={() => setHovered(false)}
            onClick={() => !feature.comingSoon && navigate(feature.path)}
            className={`group relative flex items-center gap-5 rounded-2xl border px-2 py-4 transition-all duration-250 ${
                feature.comingSoon
                    ? 'border-white/8 bg-slate-950/30 opacity-50 cursor-not-allowed'
                    : 'border-white/10 bg-slate-950/45 backdrop-blur-xl cursor-pointer hover:border-white/20 hover:bg-slate-900/60 hover:shadow-[0_4px_28px_rgba(82,39,255,0.14)]'
            }`}
        >
            {/* Hover spotlight */}
            <AnimatePresence>
                {hovered && !feature.comingSoon && (
                    <motion.div
                        initial={{ opacity: 0 }}
                        animate={{ opacity: 1 }}
                        exit={{ opacity: 0 }}
                        className="absolute inset-0 z-0 rounded-2xl pointer-events-none"
                        style={{
                            background: `radial-gradient(600px circle at var(--mouse-x) var(--mouse-y), ${feature.color}10, transparent 55%)`,
                        }}
                    />
                )}
            </AnimatePresence>

            {/* Icon */}
            <div
                className="relative z-10 flex h-11 w-11 shrink-0 items-center justify-center rounded-xl border transition-all duration-300 group-hover:scale-105"
                style={{
                    borderColor: `${feature.color}28`,
                    background: `${feature.color}0d`,
                    boxShadow: hovered ? `0 0 18px ${feature.color}1a` : 'none',
                }}
            >
                <Icon size={20} style={{ color: feature.color }} />
            </div>

            {/* Text */}
            <div className="relative z-10 flex-1 min-w-0">
                <div className="flex items-center gap-2.5">
                    <span className="text-sm font-semibold text-white">
                        {feature.label}
                    </span>
                    {feature.comingSoon && (
                        <span className="rounded-full border border-white/10 bg-white/5 px-2 py-0.5 text-[9px] font-bold tracking-widest"
                            style={{ color: 'rgba(166,200,255,0.4)' }}>
                            SOON
                        </span>
                    )}
                </div>
                <p className="mt-0.5 text-xs leading-relaxed truncate transition-colors duration-200"
                    style={{ color: hovered ? 'rgba(199,214,255,0.75)' : 'rgba(199,214,255,0.45)' }}>
                    {feature.description}
                </p>
            </div>

            {/* Right side: artifact + status + arrow */}
            <div className="relative z-10 flex shrink-0 items-center gap-4">
                <div className="hidden sm:flex flex-col items-end gap-1">
                    <span className="font-mono text-[10px] uppercase tracking-widest"
                        style={{ color: 'rgba(166,200,255,0.28)' }}>
                        {feature.artifact}
                    </span>
                    <div className="flex items-center gap-1.5">
                        <span
                            className="h-1.5 w-1.5 rounded-full"
                            style={{
                                background: feature.comingSoon ? 'rgba(255,255,255,0.15)' : feature.color,
                                boxShadow: feature.comingSoon ? 'none' : `0 0 5px ${feature.color}`,
                            }}
                        />
                        <span className="font-mono text-[10px]"
                            style={{ color: 'rgba(166,200,255,0.28)' }}>
                            {feature.stats}
                        </span>
                    </div>
                </div>

                {!feature.comingSoon && (
                    <div
                        className="flex h-8 w-8 items-center justify-center rounded-xl border border-white/10 bg-white/5 text-white/40 opacity-0 -translate-x-1 transition-all duration-250 group-hover:opacity-100 group-hover:translate-x-0 group-hover:text-white/70"
                    >
                        <ArrowRight size={14} />
                    </div>
                )}
            </div>
        </motion.div>
    );
}

function DashboardHomePage({ user }) {
    const firstName = user?.firstName || user?.primaryEmailAddress?.emailAddress?.split('@')[0] || 'Operator';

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
                {/* ── Lightfall background — same as Landing/Signup ── */}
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
                    <header className="mb-8">
                        <motion.p
                            initial={{ opacity: 0, x: -8 }}
                            animate={{ opacity: 1, x: 0 }}
                            className="font-mono text-[11px] font-semibold uppercase tracking-[0.2em] flex items-center gap-2"
                            style={{ color: '#A6C8FF' }}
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
                            className="mt-2 text-sm leading-relaxed"
                            style={{ color: 'rgba(199,214,255,0.55)' }}
                        >
                            Select an analysis module to run a specialised scan against your repository.
                        </motion.p>
                    </header>

                    {/* ── Hero Primary Action ── */}
                    <motion.div
                        initial={{ opacity: 0, y: 12 }}
                        animate={{ opacity: 1, y: 0 }}
                        transition={{ delay: 0.18 }}
                        className="group mb-5 relative overflow-hidden rounded-2xl border border-white/10 bg-slate-950/50 backdrop-blur-xl p-6 transition-all duration-300 hover:border-white/20 hover:shadow-[0_8px_40px_rgba(82,39,255,0.18)]"
                    >
                        {/* Corner glow */}
                        <div
                            className="pointer-events-none absolute inset-0 rounded-2xl opacity-0 group-hover:opacity-100 transition-opacity duration-500"
                            style={{ background: 'radial-gradient(350px circle at 0% 100%, rgba(82,39,255,0.12), transparent 70%)' }}
                        />

                        {/* Decorative bg icon */}
                        <div
                            className="absolute -bottom-8 -right-8 transition-transform duration-700 group-hover:-rotate-12 group-hover:scale-110 pointer-events-none"
                            style={{ color: 'rgba(82,39,255,0.07)' }}
                        >
                            <Cpu size={160} strokeWidth={1} />
                        </div>

                        <div className="relative z-10 flex items-center justify-between gap-4">
                            <div className="flex items-center gap-4">
                                <div
                                    className="flex h-12 w-12 shrink-0 items-center justify-center rounded-xl border"
                                    style={{ borderColor: 'rgba(166,200,255,0.25)', background: 'rgba(166,200,255,0.08)' }}
                                >
                                    <FileCode2 size={22} style={{ color: '#A6C8FF' }} />
                                </div>
                                <div>
                                    <p className="font-mono text-[10px] font-bold uppercase tracking-widest mb-0.5"
                                        style={{ color: 'rgba(166,200,255,0.55)' }}>
                                        Primary Analysis
                                    </p>
                                    <h2
                                        className="text-lg font-extrabold bg-clip-text text-transparent"
                                        style={{ backgroundImage: 'linear-gradient(to right, #ffffff, #c7d6ff, #A6C8FF)' }}
                                    >
                                        Project Intelligence
                                    </h2>
                                    <p className="mt-0.5 text-xs leading-relaxed hidden sm:block"
                                        style={{ color: 'rgba(199,214,255,0.5)' }}>
                                        Comprehensive AST-level audit — structural insights standard IDEs miss.
                                    </p>
                                </div>
                            </div>

                            <button
                                onClick={() => navigate('/home/overview')}
                                className="shrink-0 group/btn flex items-center gap-2 rounded-xl bg-white px-5 py-2.5 text-sm font-bold text-slate-950 shadow-[0_0_24px_rgba(82,39,255,0.28)] transition-all hover:-translate-y-0.5 hover:bg-[#A6C8FF] hover:shadow-[0_0_32px_rgba(166,200,255,0.4)] active:scale-95"
                            >
                                Scan
                                <ArrowUpRight size={15} className="transition-transform duration-300 group-hover/btn:translate-x-0.5 group-hover/btn:-translate-y-0.5" />
                            </button>
                        </div>
                    </motion.div>

                    {/* ── Section Label ── */}
                    <motion.p
                        initial={{ opacity: 0 }}
                        animate={{ opacity: 1 }}
                        transition={{ delay: 0.24 }}
                        className="mb-3 px-1 font-mono text-[10px] font-semibold uppercase tracking-[0.18em]"
                        style={{ color: 'rgba(166,200,255,0.35)' }}
                    >
                        Analysis Modules
                    </motion.p>

                    {/* ── Single-Column Feature List ── */}
                    <motion.div
                        variants={listVariants}
                        initial="hidden"
                        animate="show"
                        className="flex flex-col gap-2.5"
                    >
                        {FEATURES.map((feature) => (
                            <FeatureRow key={feature.id} feature={feature} />
                        ))}

                        {/* Connect Repo row */}
                        <motion.div
                            variants={rowVariants}
                            className="flex cursor-pointer items-center gap-5 rounded-2xl border border-dashed border-white/10 bg-transparent px-5 py-4 transition-all duration-250 hover:border-white/20 hover:bg-slate-950/30"
                        >
                            <div
                                className="flex h-11 w-11 shrink-0 items-center justify-center rounded-xl border border-white/10"
                                style={{ background: 'rgba(166,200,255,0.05)', color: 'rgba(166,200,255,0.35)' }}
                            >
                                <GitBranch size={18} />
                            </div>
                            <div className="flex-1">
                                <p className="text-sm font-medium" style={{ color: 'rgba(199,214,255,0.45)' }}>
                                    Connect Repository
                                </p>
                                <p className="mt-0.5 text-xs" style={{ color: 'rgba(199,214,255,0.22)' }}>
                                    Analyse another project
                                </p>
                            </div>
                        </motion.div>
                    </motion.div>

                    {/* ── Status Bar ── */}
                    <motion.div
                        initial={{ opacity: 0 }}
                        animate={{ opacity: 1 }}
                        transition={{ delay: 0.55 }}
                        className="mt-8 flex flex-wrap items-center gap-5 border-t pt-5"
                        style={{ borderColor: 'rgba(255,255,255,0.06)' }}
                    >
                        <div className="flex items-center gap-2 font-mono text-[11px]"
                            style={{ color: 'rgba(166,200,255,0.45)' }}>
                            <span className="relative flex h-1.5 w-1.5">
                                <span
                                    className="absolute inline-flex h-full w-full animate-ping rounded-full opacity-75"
                                    style={{ background: '#A6C8FF' }}
                                />
                                <span className="relative inline-flex h-1.5 w-1.5 rounded-full" style={{ background: '#A6C8FF' }} />
                            </span>
                            SYSTEM_READY
                        </div>
                        <span className="font-mono text-[11px]" style={{ color: 'rgba(166,200,255,0.25)' }}>
                            USER: {firstName.toUpperCase()}
                        </span>
                        <span className="font-mono text-[11px]" style={{ color: 'rgba(166,200,255,0.25)' }}>
                            CAPACITY: 98.2%
                        </span>
                    </motion.div>
                </div>

                {/* Scanning line */}
                <motion.div
                    aria-hidden="true"
                    className="pointer-events-none fixed inset-x-0 z-20 h-[1px] w-full"
                    style={{
                        background: 'linear-gradient(90deg, transparent, #A6C8FF, #5227FF, #FF9FFC, transparent)',
                        boxShadow: '0 0 12px rgba(166,200,255,0.4)',
                    }}
                    initial={{ top: '-2%' }}
                    animate={{ top: '102%' }}
                    transition={{ duration: 5, repeat: Infinity, ease: 'linear', repeatDelay: 3 }}
                />
            </div>
        </DashboardLayout>
    );
}

export default DashboardHomePage;