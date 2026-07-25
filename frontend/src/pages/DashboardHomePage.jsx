import { motion } from 'framer-motion';
import { Network, Box, Activity, HeartPulse, ArrowUpRight, ScanLine, Terminal } from 'lucide-react';
import DashboardLayout from '../components/DashboardLayout';
import { navigate } from '../lib/navigation';

const FEATURES = [
    {
        id: 'overview',
        path: '/home/overview',
        label: 'Overview',
        artifact: 'overview.map',
        description: 'A birds-eye read of your stack — frameworks, languages, and file structure parsed straight from the source.',
        icon: ScanLine,
        color: '#5EEAD4',
    },
    {
        id: 'dependency',
        path: '/home/dependency',
        label: 'Dependency Graph',
        artifact: 'dependency.graph',
        description: 'Every import and module relationship as an interactive graph. Zoom, filter, trace a connection end to end.',
        icon: Network,
        color: '#8B8FFF',
    },
    {
        id: 'architecture',
        path: '/home/architecture',
        label: 'Architecture Diagram',
        artifact: 'architecture.sys',
        description: 'Modules, services, and folders grouped into a layered view of how the system actually fits together.',
        icon: Box,
        color: '#F472B6',
    },
    {
        id: 'uml',
        path: '/home/uml',
        label: 'UML Class Diagram',
        artifact: 'classes.uml',
        description: 'Classes, interfaces, and inheritance chains — regenerated automatically so it never drifts from the code.',
        icon: Activity,
        color: '#5EEAD4',
    },
    {
        id: 'quality',
        path: '/home/quality',
        label: 'Code Quality',
        artifact: 'quality.diff',
        description: 'Complexity hotspots and code smells, with refactor suggestions before they harden into tech debt.',
        icon: HeartPulse,
        color: '#FBBF24',
        comingSoon: true,
    },
];

const rowVariants = {
    hidden: { opacity: 0, x: -12 },
    show: (i) => ({
        opacity: 1,
        x: 0,
        transition: { delay: 0.5 + i * 0.09, duration: 0.4, ease: 'easeOut' },
    }),
};

function ToolRow({ feature, index, isLast }) {
    const Icon = feature.icon;
    return (
        <motion.div
            custom={index}
            variants={rowVariants}
            initial="hidden"
            animate="show"
            whileHover={feature.comingSoon ? {} : { x: 3, transition: { duration: 0.15 } }}
            onClick={() => !feature.comingSoon && navigate(feature.path)}
            role={feature.comingSoon ? undefined : 'button'}
            tabIndex={feature.comingSoon ? undefined : 0}
            onKeyDown={(e) => {
                if (!feature.comingSoon && (e.key === 'Enter' || e.key === ' ')) navigate(feature.path);
            }}
            className={`group relative flex items-start gap-3 border-b border-white/[0.06] py-5 pr-4 outline-none transition-colors duration-200 last:border-b-0 ${
                feature.comingSoon
                    ? 'opacity-50'
                    : 'cursor-pointer hover:bg-white/[0.025] focus-visible:bg-white/[0.04]'
            }`}
        >
            {/* tree connector — echoes a repo directory listing */}
            <span
                aria-hidden="true"
                className="w-6 flex-shrink-0 select-none pl-3 pt-1.5 font-mono text-[13px] text-white/15"
            >
                {isLast ? '└─' : '├─'}
            </span>

            {/* icon */}
            <div
                className="relative mt-0.5 flex-shrink-0 grid h-9 w-9 place-items-center rounded-lg border"
                style={{ borderColor: `${feature.color}30`, background: `${feature.color}0D` }}
            >
                <Icon className="h-4 w-4" style={{ color: feature.color }} />
            </div>

            {/* text */}
            <div className="min-w-0 flex-1">
                <div className="flex flex-wrap items-baseline gap-x-2.5 gap-y-1">
                    <span className="text-[15px] font-semibold text-white">{feature.label}</span>
                    <span className="font-mono text-[11px] tracking-tight text-white/30">{feature.artifact}</span>
                    {feature.comingSoon && (
                        <span className="rounded-full border border-amber-400/25 bg-amber-400/10 px-2 py-0.5 text-[10px] font-semibold uppercase tracking-wider text-amber-300">
                            Queued
                        </span>
                    )}
                </div>
                <p className="mt-1.5 text-[13.5px] leading-relaxed text-slate-500 transition-colors duration-200 group-hover:text-slate-400">
                    {feature.description}
                </p>
            </div>

            {!feature.comingSoon && (
                <ArrowUpRight className="mt-1 h-4 w-4 flex-shrink-0 text-white/20 transition-all duration-200 group-hover:-translate-y-0.5 group-hover:translate-x-0.5 group-hover:text-white" />
            )}
        </motion.div>
    );
}

function DashboardHomePage({ user }) {
    const firstName = user?.firstName || user?.primaryEmailAddress?.emailAddress?.split('@')[0] || 'there';
    const activeCount = FEATURES.filter((f) => !f.comingSoon).length;

    return (
        <DashboardLayout user={user}>
            {/* blueprint grid backdrop */}
            <div
                aria-hidden="true"
                className="pointer-events-none fixed inset-0 z-0 opacity-[0.06]"
                style={{
                    backgroundImage:
                        'linear-gradient(rgba(94,234,212,0.5) 1px, transparent 1px), linear-gradient(90deg, rgba(94,234,212,0.5) 1px, transparent 1px)',
                    backgroundSize: '42px 42px',
                }}
            />
            <div className="pointer-events-none fixed inset-0 z-0 bg-gradient-to-b from-[#05070A] via-transparent to-[#05070A]" />

            <div className="relative z-10 mx-auto max-w-2xl py-10">
                {/* header */}
                <motion.div
                    initial={{ opacity: 0, y: -12 }}
                    animate={{ opacity: 1, y: 0 }}
                    transition={{ duration: 0.5 }}
                    className="mb-8"
                >
                    <div className="mb-5 flex items-center gap-2 font-mono text-[11px] text-emerald-300/70">
                        <Terminal className="h-3.5 w-3.5" />
                        <span>repo-x-ray</span>
                        <span className="text-white/20">/</span>
                        <span className="text-white/40">{firstName.toLowerCase()}</span>
                        <span className="ml-1 inline-block h-3 w-[6px] animate-pulse bg-emerald-300/70 motion-reduce:animate-none" />
                    </div>

                    <h1 className="text-3xl font-bold tracking-tight text-white sm:text-[2.15rem]">
                        Welcome back, {firstName}
                    </h1>
                    <p className="mt-2.5 max-w-md text-[15px] leading-relaxed text-slate-500">
                        Point a tool at your repository and see straight through it — structure, dependencies, and
                        quality, generated on demand.
                    </p>
                </motion.div>

                {/* section label */}
                <div className="mb-1 flex items-center justify-between px-1">
                    <p className="font-mono text-[11px] font-semibold uppercase tracking-[0.2em] text-white/35">
                        Scan Tools
                    </p>
                    <p className="font-mono text-[11px] text-white/25">{activeCount} online</p>
                </div>

                {/* tool list, styled as a directory listing */}
                <div className="relative overflow-hidden rounded-2xl border border-white/[0.08] bg-white/[0.015] backdrop-blur-xl">
                    {/* scan beam sweep — signature element, ties directly to the product name */}
                    <motion.div
                        aria-hidden="true"
                        className="pointer-events-none absolute inset-x-0 z-20 h-16 motion-reduce:hidden"
                        style={{
                            background:
                                'linear-gradient(180deg, transparent 0%, rgba(94,234,212,0.16) 45%, rgba(94,234,212,0.55) 50%, rgba(94,234,212,0.16) 55%, transparent 100%)',
                        }}
                        initial={{ top: '-15%' }}
                        animate={{ top: '105%' }}
                        transition={{ duration: 1.3, delay: 0.15, ease: [0.4, 0, 0.2, 1] }}
                    />
                    {FEATURES.map((feature, i) => (
                        <ToolRow key={feature.id} feature={feature} index={i} isLast={i === FEATURES.length - 1} />
                    ))}
                </div>
            </div>
        </DashboardLayout>
    );
}

export default DashboardHomePage;