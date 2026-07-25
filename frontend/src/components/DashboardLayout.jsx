import { useState, useEffect } from 'react';
import { useClerk } from '@clerk/clerk-react';
import Navbar from './Navbar';
import Footer from './Footer';
import { dashboardOptions } from '../lib/dashboardOptions';
import { navigate } from '../lib/navigation';

function DashboardLayout({ user, children, fullWidth = false }) {
    const { signOut } = useClerk();
    const [mobileMenuOpen, setMobileMenuOpen] = useState(false);
    const [currentPath, setCurrentPath] = useState(window.location.pathname);

    useEffect(() => {
        const handlePopState = () => setCurrentPath(window.location.pathname);
        window.addEventListener('popstate', handlePopState);
        return () => window.removeEventListener('popstate', handlePopState);
    }, []);

    const selectedOption = dashboardOptions.find(opt => opt.path === currentPath)?.id || 'overview';

    const handleOptionSelect = (id) => {
        const option = dashboardOptions.find(opt => opt.id === id);
        if (option) {
            navigate(option.path);
        }
        setMobileMenuOpen(false);
    };

    return (
        <div className={`min-h-screen text-white flex flex-col ${fullWidth ? 'bg-[#020617]' : 'bg-slate-950'}`}>
            <Navbar
                user={user}
                menuOpen={mobileMenuOpen}
                onMenuToggle={() => setMobileMenuOpen(!mobileMenuOpen)}
                onSignOut={() => signOut()}
                dashboardOptions={dashboardOptions}
                selectedOption={selectedOption}
                onOptionSelect={handleOptionSelect}
            />

            <div className="flex flex-1 pt-32">
                <aside className={`${mobileMenuOpen ? 'block' : 'hidden'} absolute inset-x-0 top-32 z-40 border-b border-white/10 ${fullWidth ? 'bg-[#020617]/90 backdrop-blur-xl' : 'bg-slate-950'} p-4 shadow-xl lg:hidden`}>
                    <p className="mb-4 px-3 text-xs font-semibold uppercase tracking-wider text-slate-500">Workspace tools</p>
                    <nav className="space-y-2">
                        {dashboardOptions.map((option) => {
                            const Icon = option.icon;
                            const isSelected = option.id === selectedOption;
                            return (
                                <button
                                    key={option.id}
                                    className={`flex w-full items-center gap-3 rounded-xl px-3 py-3 text-left transition ${isSelected ? 'bg-white/10 text-white ring-1 ring-white/20' : 'text-slate-400 hover:bg-slate-800 hover:text-white'}`}
                                    onClick={() => handleOptionSelect(option.id)}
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

                <main className={`min-h-[calc(100vh-8rem)] min-w-0 flex-1 w-full ${fullWidth ? 'p-0' : 'p-5 lg:p-8 mx-auto max-w-7xl'}`}>
                    {children}
                </main>
            </div>
            <Footer user={user} currentPath={currentPath} />
        </div>
    );
}

export default DashboardLayout;
