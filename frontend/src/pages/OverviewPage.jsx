import { motion } from 'framer-motion';
import { ScanLine, Construction, Sparkles } from 'lucide-react';
import DashboardLayout from '../components/DashboardLayout';

function UnderBuilding({ label, description, icon: Icon, color = '#A6C8FF' }) {
    return (
        <div className="relative flex min-h-[calc(100vh-12rem)] flex-col items-center justify-center overflow-hidden rounded-3xl border border-white/10 bg-slate-950/60 p-8 text-center backdrop-blur-xl">
            {/* Ambient glows */}
            <div className="pointer-events-none absolute -top-24 left-1/2 h-64 w-64 -translate-x-1/2 rounded-full blur-[100px]" style={{ background: `${color}22` }} />
            <div className="pointer-events-none absolute bottom-0 right-0 h-48 w-48 rounded-full blur-[80px] bg-[#5227FF]/15" />

            <motion.div
                initial={{ opacity: 0, scale: 0.85 }}
                animate={{ opacity: 1, scale: 1 }}
                transition={{ duration: 0.5, ease: 'easeOut' }}
                className="relative flex flex-col items-center"
            >
                {/* Animated icon stack */}
                <div className="relative mb-8">
                    <div
                        className="absolute inset-0 rounded-3xl blur-2xl opacity-40"
                        style={{ background: `${color}44` }}
                    />
                    <div
                        className="relative grid h-24 w-24 place-items-center rounded-3xl border border-white/10 bg-white/5 shadow-2xl"
                        style={{ boxShadow: `0 0 40px ${color}33` }}
                    >
                        <Icon className="h-10 w-10" style={{ color }} />
                    </div>
                    {/* Orbiting construction icon */}
                    <motion.div
                        animate={{ rotate: 360 }}
                        transition={{ duration: 8, repeat: Infinity, ease: 'linear' }}
                        className="absolute -right-3 -top-3 grid h-8 w-8 place-items-center rounded-full border border-amber-400/30 bg-amber-400/10"
                    >
                        <Construction className="h-4 w-4 text-amber-400" />
                    </motion.div>
                </div>

                {/* Badge */}
                <span className="mb-5 flex items-center gap-2 rounded-full border border-amber-400/25 bg-amber-400/10 px-4 py-1.5 text-xs font-bold tracking-widest text-amber-400 uppercase">
                    <Sparkles className="h-3 w-3" />
                    Under Construction
                </span>

                <h2
                    className="text-3xl font-extrabold tracking-tight sm:text-4xl bg-clip-text text-transparent"
                    style={{ backgroundImage: `linear-gradient(135deg, #fff 30%, ${color})` }}
                >
                    {label}
                </h2>
                <p className="mt-4 max-w-md text-base leading-relaxed text-slate-400">
                    {description}
                </p>

                {/* Animated progress dots */}
                <div className="mt-10 flex items-center gap-3">
                    {[0, 1, 2].map(i => (
                        <motion.span
                            key={i}
                            animate={{ scale: [1, 1.4, 1], opacity: [0.4, 1, 0.4] }}
                            transition={{ duration: 1.2, repeat: Infinity, delay: i * 0.3 }}
                            className="h-2.5 w-2.5 rounded-full"
                            style={{ background: color }}
                        />
                    ))}
                </div>
                <p className="mt-3 text-xs text-slate-500 tracking-wider">Building something great…</p>
            </motion.div>
        </div>
    );
}

function OverviewPage({ user }) {
    return (
        <DashboardLayout user={user}>
            <div className="mb-6">
                <p className="text-sm text-slate-500">Workspace / Overview</p>
                <h2 className="mt-2 text-2xl font-bold tracking-tight">Overview</h2>
            </div>
            <UnderBuilding
                label="Overview"
                description="Tech stack detection, language breakdown, file structure analysis, and key repo details — all parsed at AST-level precision. Coming very soon."
                icon={ScanLine}
                color="#A6C8FF"
            />
        </DashboardLayout>
    );
}

export default OverviewPage;
