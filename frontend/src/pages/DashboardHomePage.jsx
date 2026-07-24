import { motion } from 'framer-motion';
import { GitBranch, Network, Box, Activity, HeartPulse, ArrowUpRight, ScanLine, Sparkles } from 'lucide-react';
import DashboardLayout from '../components/DashboardLayout';
import Lightfall from '../components/Lightfall';
import { navigate } from '../lib/navigation';

const FEATURES = [
    {
        id: 'overview',
        path: '/home/overview',
        label: 'Overview',
        description: 'Get a birds-eye view of your entire tech stack — frameworks, languages, file structure, and key details — all parsed directly from your codebase.',
        icon: ScanLine,
        color: '#A6C8FF',
        glow: 'rgba(166,200,255,0.2)',
        tag: 'Tech Stack',
    },
    {
        id: 'dependency',
        path: '/home/dependency',
        label: 'Dependency Graph',
        description: 'Visualize every import and module relationship as an interactive graph. Zoom, filter, and trace connections across your entire repository.',
        icon: Network,
        color: '#5227FF',
        glow: 'rgba(82,39,255,0.2)',
        tag: 'Graph',
    },
    {
        id: 'architecture',
        path: '/home/architecture',
        label: 'Architecture Diagram',
        description: 'Group modules, services, and folders into a layered architecture view. Instantly understand how your system is structured end-to-end.',
        icon: Box,
        color: '#FF9FFC',
        glow: 'rgba(255,159,252,0.2)',
        tag: 'Structure',
    },
    {
        id: 'uml',
        path: '/home/uml',
        label: 'UML Class Diagram',
        description: 'Explore all classes, interfaces, and inheritance chains. Auto-generated UML that stays perfectly in sync with your actual code.',
        icon: Activity,
        color: '#A6C8FF',
        glow: 'rgba(166,200,255,0.2)',
        tag: 'Classes',
    },
    {
        id: 'quality',
        path: '/home/quality',
        label: 'Code Quality',
        description: 'Track complexity hotspots, code smells, and maintainability signals. AI-generated refactor suggestions before they become tech debt.',
        icon: HeartPulse,
        color: '#FF9FFC',
        glow: 'rgba(255,159,252,0.2)',
        tag: 'Coming Soon',
        comingSoon: true,
    },
];

const fadeUp = {
    hidden: { opacity: 0, y: 28 },
    show: (i) => ({ opacity: 1, y: 0, transition: { delay: i * 0.08, duration: 0.5, ease: 'easeOut' } }),
};

function FeatureCard({ feature, index }) {
    const Icon = feature.icon;
    return (
        <motion.div
            custom={index}
            variants={fadeUp}
            initial="hidden"
            animate="show"
            whileHover={{ y: -6, transition: { duration: 0.2 } }}
            className={`group relative flex flex-col overflow-hidden rounded-2xl border border-white/10 bg-slate-950/60 backdrop-blur-xl shadow-2xl transition-all duration-300 hover:border-white/20 hover:shadow-[0_20px_40px_rgba(82,39,255,0.15)] ${feature.comingSoon ? 'opacity-70' : 'cursor-pointer'}`}
            onClick={() => !feature.comingSoon && navigate(feature.path)}
        >
            {/* Glow blob */}
            <div
                className="pointer-events-none absolute -top-10 -left-10 h-40 w-40 rounded-full blur-3xl opacity-30 group-hover:opacity-50 transition-opacity duration-500"
                style={{ background: feature.glow }}
            />

            {/* Header */}
            <div className="flex items-center justify-between border-b border-white/8 px-6 py-4 bg-white/5 group-hover:bg-white/8 transition-colors">
                <div className="flex items-center gap-3">
                    <div className="rounded-xl p-2.5 bg-white/5 border border-white/10" style={{ boxShadow: `0 0 16px ${feature.color}22` }}>
                        <Icon className="h-5 w-5" style={{ color: feature.color }} />
                    </div>
                    <span className="font-semibold text-white text-sm tracking-tight">{feature.label}</span>
                </div>
                <div className="flex items-center gap-2">
                    <span
                        className="rounded-full px-2.5 py-0.5 text-[10px] font-bold tracking-wider uppercase"
                        style={{
                            background: feature.comingSoon ? 'rgba(251,191,36,0.1)' : `${feature.color}18`,
                            color: feature.comingSoon ? '#FCD34D' : feature.color,
                            border: `1px solid ${feature.comingSoon ? 'rgba(251,191,36,0.25)' : feature.color + '30'}`,
                        }}
                    >
                        {feature.tag}
                    </span>
                    {!feature.comingSoon && (
                        <ArrowUpRight
                            className="h-4 w-4 text-slate-500 group-hover:text-white transition-all duration-200 group-hover:translate-x-0.5 group-hover:-translate-y-0.5"
                        />
                    )}
                </div>
            </div>

            {/* Body */}
            <div className="flex flex-1 flex-col justify-between p-6">
                <p className="text-sm leading-relaxed text-slate-400 group-hover:text-slate-300 transition-colors duration-200">
                    {feature.description}
                </p>
                {!feature.comingSoon && (
                    <button
                        className="mt-6 flex items-center gap-2 self-start rounded-xl border border-white/10 bg-white/5 px-4 py-2 text-xs font-semibold text-slate-300 transition-all hover:bg-white/10 hover:text-white"
                        onClick={(e) => { e.stopPropagation(); navigate(feature.path); }}
                    >
                        Open {feature.label}
                        <ArrowUpRight className="h-3.5 w-3.5" />
                    </button>
                )}
            </div>
        </motion.div>
    );
}

function DashboardHomePage({ user }) {
    const firstName = user?.firstName || user?.primaryEmailAddress?.emailAddress?.split('@')[0] || 'there';

    return (
        <DashboardLayout user={user}>
            {/* Subtle ambient background glow (no full Lightfall overlay to keep perf fine inside layout) */}
            <div className="pointer-events-none fixed inset-0 z-0 overflow-hidden">
                <div className="absolute -top-40 left-1/4 h-[500px] w-[500px] rounded-full bg-[#5227FF] opacity-10 blur-[120px]" />
                <div className="absolute top-1/2 -right-20 h-[400px] w-[400px] rounded-full bg-[#A6C8FF] opacity-8 blur-[100px]" />
                <div className="absolute bottom-0 left-10 h-[300px] w-[300px] rounded-full bg-[#FF9FFC] opacity-8 blur-[100px]" />
            </div>

            <div className="relative z-10">
                {/* Hero Section */}
                <motion.div
                    initial={{ opacity: 0, y: -20 }}
                    animate={{ opacity: 1, y: 0 }}
                    transition={{ duration: 0.5 }}
                    className="mb-12"
                >
                    <div className="flex items-center gap-3 mb-4">
                        <div className="h-px flex-1 bg-gradient-to-r from-transparent via-white/10 to-transparent" />
                        <span className="flex items-center gap-2 rounded-full border border-white/10 bg-white/5 px-4 py-1.5 text-xs font-semibold tracking-widest text-slate-400 uppercase">
                            <span className="relative flex h-2 w-2">
                                <span className="absolute inline-flex h-full w-full animate-ping rounded-full bg-[#A6C8FF] opacity-75" />
                                <span className="relative inline-flex h-2 w-2 rounded-full bg-[#A6C8FF]" />
                            </span>
                            Workspace Active
                        </span>
                        <div className="h-px flex-1 bg-gradient-to-r from-transparent via-white/10 to-transparent" />
                    </div>

                    <h1 className="text-4xl font-extrabold tracking-tight sm:text-5xl bg-clip-text text-transparent bg-gradient-to-r from-white via-indigo-100 to-[#A6C8FF]">
                        Welcome back, {firstName} 👋
                    </h1>
                    <p className="mt-4 max-w-2xl text-lg text-slate-400 leading-relaxed">
                        Your repository intelligence hub. Pick a tool below to start exploring — from high-level architecture to line-level quality signals.
                    </p>

                    {/* Quick stats row */}
                    <div className="mt-8 flex flex-wrap gap-4">
                        {[
                            { label: 'Tools Available', value: '4', color: '#A6C8FF' },
                            { label: 'Coming Soon', value: '1', color: '#FCD34D' },
                            { label: 'AI-Powered', value: '100%', color: '#FF9FFC' },
                        ].map((stat) => (
                            <div
                                key={stat.label}
                                className="flex items-center gap-3 rounded-xl border border-white/10 bg-white/5 px-5 py-3 backdrop-blur-md"
                            >
                                <span className="text-2xl font-extrabold" style={{ color: stat.color }}>{stat.value}</span>
                                <span className="text-sm text-slate-400">{stat.label}</span>
                            </div>
                        ))}
                    </div>
                </motion.div>

                {/* Section Heading */}
                <motion.div
                    initial={{ opacity: 0 }}
                    animate={{ opacity: 1 }}
                    transition={{ delay: 0.25, duration: 0.4 }}
                    className="mb-6 flex items-center gap-4"
                >
                    <div>
                        <p className="font-mono text-xs font-semibold tracking-[0.25em] text-[#A6C8FF] uppercase">Explore Tools</p>
                        <h2 className="mt-1 text-xl font-bold text-white">Deep insight into your codebase</h2>
                    </div>
                    <div className="ml-auto flex items-center gap-2 text-xs text-slate-500">
                        <Sparkles className="h-4 w-4 text-[#FF9FFC]" />
                        <span>AST-level precision</span>
                    </div>
                </motion.div>

                {/* Feature Cards Grid */}
                <div className="grid gap-5 sm:grid-cols-2 xl:grid-cols-3">
                    {FEATURES.map((feature, i) => (
                        <FeatureCard key={feature.id} feature={feature} index={i} />
                    ))}
                </div>

                {/* Bottom CTA */}
                <motion.div
                    initial={{ opacity: 0, y: 20 }}
                    animate={{ opacity: 1, y: 0 }}
                    transition={{ delay: 0.6, duration: 0.5 }}
                    className="mt-12 overflow-hidden rounded-3xl border border-white/10 bg-gradient-to-b from-white/5 to-transparent p-[1px] shadow-[0_0_40px_rgba(82,39,255,0.08)]"
                >
                    <div className="relative rounded-3xl bg-slate-950/80 px-8 py-10 text-center backdrop-blur-xl overflow-hidden">
                        <div className="absolute -left-20 -top-20 h-[200px] w-[200px] rounded-full bg-[#5227FF] opacity-15 blur-[60px]" />
                        <div className="absolute -bottom-20 -right-20 h-[200px] w-[200px] rounded-full bg-[#FF9FFC] opacity-15 blur-[60px]" />
                        <div className="relative">
                            <GitBranch className="mx-auto h-8 w-8 text-[#A6C8FF] mb-4" />
                            <h3 className="text-2xl font-extrabold tracking-tight bg-clip-text text-transparent bg-gradient-to-b from-white to-[#A6C8FF]/80">
                                Ready to explore?
                            </h3>
                            <p className="mx-auto mt-3 max-w-md text-sm text-slate-400">
                                Start with the <span className="text-white font-semibold">Overview</span> to get the full picture of your repository, then drill down into graphs and diagrams.
                            </p>
                            <button
                                onClick={() => navigate('/home/overview')}
                                className="mt-6 inline-flex items-center gap-2 rounded-xl bg-white px-7 py-3 text-sm font-bold text-slate-900 shadow-[0_0_30px_rgba(255,255,255,0.15)] transition-all hover:scale-105 hover:bg-slate-100"
                            >
                                <ScanLine className="h-4 w-4" />
                                Start with Overview
                            </button>
                        </div>
                    </div>
                </motion.div>
            </div>
        </DashboardLayout>
    );
}

export default DashboardHomePage;

