import { useState } from 'react';
import { useClerk } from '@clerk/clerk-react';
import { FiActivity, FiBox, FiGitBranch, FiHeart, FiMenu, FiX } from 'react-icons/fi';
import AstExplorer from './AstExplorer';

const dashboardOptions = [
    { id: 'ast', label: 'AST Explorer', description: 'Map files and imports', icon: FiGitBranch, active: true },
    { id: 'dependency', label: 'Dependency Health', description: 'Review dependency risks', icon: FiBox },
    { id: 'api', label: 'API Map', description: 'Discover API relationships', icon: FiActivity },
    { id: 'quality', label: 'Code Quality', description: 'Track quality signals', icon: FiHeart }
];

function DashboardPage({ user }) {
    const { signOut } = useClerk();
    const [selectedOption, setSelectedOption] = useState('ast');
    const [mobileMenuOpen, setMobileMenuOpen] = useState(false);
    const selected = dashboardOptions.find((option) => option.id === selectedOption);

    return (
        <div className="min-h-screen bg-slate-950 text-white">
            <header className="flex h-20 items-center justify-between border-b border-slate-800 px-5 lg:px-8">
                <div className="flex items-center gap-3">
                    <button className="rounded-lg p-2 text-slate-400 hover:bg-slate-800 lg:hidden" onClick={() => setMobileMenuOpen(!mobileMenuOpen)} aria-label="Toggle dashboard menu">
                        {mobileMenuOpen ? <FiX /> : <FiMenu />}
                    </button>
                    <div>
                        <p className="text-xs font-bold tracking-[0.3em] text-cyan-400">REPOXRAY</p>
                        <h1 className="mt-1 text-lg font-semibold">Developer dashboard</h1>
                    </div>
                </div>
                <div className="flex items-center gap-4 text-sm text-slate-400">
                    <span className="hidden sm:inline">{user?.firstName || user?.primaryEmailAddress?.emailAddress}</span>
                    <button className="font-semibold text-white transition hover:text-cyan-400" onClick={() => signOut()}>Sign out</button>
                </div>
            </header>

            <div className="flex">
                <aside className={`${mobileMenuOpen ? 'block' : 'hidden'} absolute inset-x-0 top-20 z-20 border-b border-slate-800 bg-slate-900 p-4 lg:static lg:block lg:min-h-[calc(100vh-5rem)] lg:w-72 lg:border-b-0 lg:border-r lg:p-6`}>
                    <p className="mb-4 px-3 text-xs font-semibold uppercase tracking-wider text-slate-500">Workspace tools</p>
                    <nav className="space-y-2">
                        {dashboardOptions.map((option) => {
                            const Icon = option.icon;
                            const isSelected = option.id === selectedOption;
                            return (
                                <button
                                    key={option.id}
                                    className={`flex w-full items-center gap-3 rounded-xl px-3 py-3 text-left transition ${isSelected ? 'bg-cyan-400/10 text-cyan-300 ring-1 ring-cyan-400/30' : 'text-slate-400 hover:bg-slate-800 hover:text-white'}`}
                                    onClick={() => { setSelectedOption(option.id); setMobileMenuOpen(false); }}
                                >
                                    <Icon className="shrink-0 text-lg" />
                                    <span>
                                        <span className="block text-sm font-semibold">{option.label}</span>
                                        <span className="mt-1 block text-xs text-slate-500">{option.description}</span>
                                    </span>
                                </button>
                            );
                        })}
                    </nav>
                </aside>

                <main className="min-h-[calc(100vh-5rem)] min-w-0 flex-1 p-5 lg:p-8">
                    <div className="mb-6 flex items-end justify-between gap-4">
                        <div>
                            <p className="text-sm text-slate-500">Workspace / {selected.label}</p>
                            <h2 className="mt-2 text-2xl font-bold tracking-tight">{selected.label}</h2>
                        </div>
                        {!selected.active && <span className="rounded-full border border-amber-400/30 bg-amber-400/10 px-3 py-1 text-xs font-semibold text-amber-300">Coming soon</span>}
                    </div>

                    {selected.active ? <AstExplorer /> : (
                        <section className="flex min-h-[calc(100vh-12rem)] items-center justify-center rounded-2xl border border-dashed border-slate-800 bg-slate-900/30 p-8 text-center">
                            <div className="max-w-md">
                                <selected.icon className="mx-auto text-4xl text-slate-700" />
                                <h3 className="mt-5 text-xl font-semibold">{selected.label} is ready for your next build</h3>
                                <p className="mt-3 text-sm leading-6 text-slate-500">This workspace is reserved for {selected.description.toLowerCase()}. We’ll add the functionality here next.</p>
                            </div>
                        </section>
                    )}
                </main>
            </div>
        </div>
    );
}

export default DashboardPage;
