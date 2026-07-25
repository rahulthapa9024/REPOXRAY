import { GitBranch, ArrowUpRight, ScanLine, Network, Box, Activity, HeartPulse } from 'lucide-react';
import { navigate } from '../lib/navigation';

const NAV_LINKS = [
    { label: 'Overview',           path: '/home/overview',      icon: ScanLine   },
    { label: 'Dependency Graph',   path: '/home/dependency',    icon: Network    },
    { label: 'Architecture',       path: '/home/architecture',  icon: Box        },
    { label: 'UML Class Diagram',  path: '/home/uml',           icon: Activity   },
    { label: 'Code Quality',       path: '/home/quality',       icon: HeartPulse },
];

function Footer({ user, currentPath }) {
    const activePath = currentPath || window.location.pathname;

    return (
        <footer className="relative z-10 border-t border-white/8 bg-slate-950/60 backdrop-blur-xl">
            <div className="mx-auto max-w-7xl px-5 py-10 lg:px-8">
                <div className="flex flex-col gap-10 lg:flex-row lg:gap-16">

                    {/* Left: Brand */}
                    <div className="flex-shrink-0 space-y-4 lg:w-64">
                        <div className="flex items-center gap-3">
                            <span className="grid h-9 w-9 place-items-center rounded-xl border border-white/15 bg-white/5 shadow-[0_0_15px_rgba(166,200,255,0.1)]">
                                <GitBranch className="h-4 w-4 text-[#A6C8FF]" />
                            </span>
                            <div className="flex items-center gap-2">
                                <span className="font-mono text-base font-bold tracking-tight text-white">RepoXRay</span>
                                <span className="flex items-center gap-1 rounded-full border border-white/10 bg-white/5 px-2 py-0.5 text-[10px] font-semibold tracking-wider text-slate-400 uppercase">
                                    <span className="relative flex h-1.5 w-1.5">
                                        <span className="absolute inline-flex h-full w-full animate-ping rounded-full bg-[#A6C8FF] opacity-75" />
                                        <span className="relative inline-flex h-1.5 w-1.5 rounded-full bg-[#A6C8FF]" />
                                    </span>
                                    Live
                                </span>
                            </div>
                        </div>
                        <p className="text-sm leading-relaxed text-slate-400">
                            Repository intelligence platform — visualize architecture, trace dependencies, and surface code quality signals, all from your codebase.
                        </p>
                        {user && (
                            <div className="flex items-center gap-2.5 rounded-xl border border-white/8 bg-white/5 px-3 py-2.5">
                                <div className="h-7 w-7 overflow-hidden rounded-lg border border-white/10 bg-slate-800 flex-shrink-0">
                                    {user.imageUrl ? (
                                        <img src={user.imageUrl} alt="User" className="h-full w-full object-cover" />
                                    ) : (
                                        <div className="flex h-full w-full items-center justify-center text-xs font-bold text-white">
                                            {user.firstName?.charAt(0) || user.primaryEmailAddress?.emailAddress?.charAt(0)?.toUpperCase() || 'U'}
                                        </div>
                                    )}
                                </div>
                                <div className="min-w-0">
                                    <p className="truncate text-xs font-medium text-slate-200">
                                        {user.firstName ? `${user.firstName} ${user.lastName || ''}`.trim() : 'User'}
                                    </p>
                                    <p className="truncate text-[11px] text-slate-500">
                                        {user.primaryEmailAddress?.emailAddress}
                                    </p>
                                </div>
                            </div>
                        )}
                    </div>

                    {/* Right: Navigation */}
                    <div className="flex-1 space-y-3">
                        <p className="font-mono text-[11px] font-semibold uppercase tracking-[0.2em] text-[#A6C8FF]">
                            Platform Tools
                        </p>
                        <div className="grid grid-cols-1 gap-1.5 sm:grid-cols-2 lg:grid-cols-3">
                            {NAV_LINKS.map((link) => {
                                const Icon = link.icon;
                                const isActive = activePath === link.path;
                                return (
                                    <button
                                        key={link.path}
                                        onClick={() => navigate(link.path)}
                                        className={`group flex items-center justify-between rounded-xl border px-4 py-3 text-left text-sm transition-all ${
                                            isActive
                                                ? 'border-white/15 bg-white/8 text-white'
                                                : 'border-transparent text-slate-400 hover:border-white/10 hover:bg-white/5 hover:text-white'
                                        }`}
                                    >
                                        <div className="flex items-center gap-2.5">
                                            <Icon className={`h-4 w-4 shrink-0 ${isActive ? 'text-[#A6C8FF]' : 'text-slate-500 group-hover:text-[#A6C8FF]'} transition-colors`} />
                                            <span className="font-medium">{link.label}</span>
                                        </div>
                                        <ArrowUpRight className={`h-3.5 w-3.5 shrink-0 transition-all ${isActive ? 'text-[#A6C8FF]' : 'text-slate-700 group-hover:text-slate-300 group-hover:translate-x-0.5 group-hover:-translate-y-0.5'}`} />
                                    </button>
                                );
                            })}
                        </div>
                    </div>
                </div>

                {/* Bottom Bar */}
                <div className="mt-10 flex flex-col items-center justify-between gap-2 border-t border-white/8 pt-6 sm:flex-row">
                    <p className="text-xs text-slate-500">
                        © {new Date().getFullYear()} RepoXRay. Built for better codebase understanding.
                    </p>
                    <p className="font-mono text-[11px] tracking-wide text-slate-600">
                        AST-level precision
                    </p>
                </div>
            </div>
        </footer>
    );
}

export default Footer;