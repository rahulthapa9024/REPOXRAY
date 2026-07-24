import { useState, useRef, useEffect } from 'react';
import { GitBranch, LogOut } from 'lucide-react';
import { FiMenu, FiX } from 'react-icons/fi';

function Navbar({ user, menuOpen, onMenuToggle, onSignOut, dashboardOptions, selectedOption, onOptionSelect }) {
    const [isProfileOpen, setIsProfileOpen] = useState(false);
    const [isConfirmingLogout, setIsConfirmingLogout] = useState(false);
    const profileRef = useRef(null);

    useEffect(() => {
        function handleClickOutside(event) {
            if (profileRef.current && !profileRef.current.contains(event.target)) {
                setIsProfileOpen(false);
                setIsConfirmingLogout(false);
            }
        }
        document.addEventListener('mousedown', handleClickOutside);
        return () => document.removeEventListener('mousedown', handleClickOutside);
    }, []);

    return (
        <header className="fixed top-6 left-1/2 z-50 -translate-x-1/2 w-full">
            <div className="mx-auto flex w-[90vw] max-w-7xl items-center justify-between rounded-2xl border border-white/15 bg-white/10 px-6 py-4 backdrop-blur-xl shadow-[0_8px_32px_rgba(0,0,0,0.25)]">
                
                {/* Logo & Mobile Menu Toggle */}
                <div className="flex items-center gap-3">
                    <button className="rounded-lg p-2 text-slate-400 hover:bg-white/15 lg:hidden" onClick={onMenuToggle} aria-label="Toggle dashboard menu">
                        {menuOpen ? <FiX /> : <FiMenu />}
                    </button>
                    <span className="grid h-10 w-10 place-items-center rounded-xl border border-white/15 bg-white/10 shadow-[0_0_15px_rgba(166,200,255,0.15)] transition-all hover:scale-105 hover:bg-white/15">
                        <GitBranch className="h-5 w-5 text-[#A6C8FF]" />
                    </span>
                    <span className="font-mono text-base font-bold tracking-tight text-white hidden sm:inline">
                        RepoXRay
                    </span>
                </div>

                {/* Navigation Options (Desktop) */}
                {dashboardOptions && (
                    <nav className="hidden lg:flex items-center gap-1 xl:gap-2">
                        {dashboardOptions.map((option) => {
                            const Icon = option.icon;
                            const isSelected = option.id === selectedOption;
                            return (
                                <button
                                    key={option.id}
                                    className={`flex items-center gap-1.5 rounded-lg px-2.5 py-1.5 text-xs font-medium transition-all hover:scale-105 ${isSelected ? 'bg-white/15 text-white shadow-sm border border-white/10' : 'text-slate-300 hover:bg-white/10 hover:text-white border border-transparent'}`}
                                    onClick={() => onOptionSelect(option.id)}
                                >
                                    <Icon className="h-3.5 w-3.5 shrink-0" />
                                    <span className="whitespace-nowrap tracking-tight">{option.label}</span>
                                </button>
                            );
                        })}
                    </nav>
                )}

                {/* User Info & Profile */}
                <div className="relative flex items-center text-sm text-slate-300" ref={profileRef}>
                    <button 
                        onClick={() => {
                            setIsProfileOpen(!isProfileOpen);
                            setIsConfirmingLogout(false);
                        }}
                        className="h-10 w-10 overflow-hidden rounded-full border border-white/20 transition-all hover:scale-105 hover:border-white/40 focus:outline-none focus:ring-2 focus:ring-white/50"
                        aria-label="User profile menu"
                    >
                        {user?.imageUrl ? (
                            <img src={user.imageUrl} alt="Profile" className="h-full w-full object-cover" />
                        ) : (
                            <div className="flex h-full w-full items-center justify-center bg-slate-800 text-white font-semibold">
                                {user?.firstName?.charAt(0) || user?.primaryEmailAddress?.emailAddress?.charAt(0)?.toUpperCase() || 'U'}
                            </div>
                        )}
                    </button>

                    {isProfileOpen && (
                        <div className="absolute right-0 top-12 mt-2 w-56 rounded-2xl border border-white/10 bg-slate-900/95 p-2 shadow-2xl backdrop-blur-xl">
                            <div className="mb-2 px-2 py-2 text-xs text-slate-400 border-b border-white/10">
                                <span className="block truncate font-medium text-slate-200">
                                    {user?.firstName ? `${user.firstName} ${user.lastName || ''}` : 'User'}
                                </span>
                                <span className="block truncate mt-0.5 text-[10px] text-slate-500">
                                    {user?.primaryEmailAddress?.emailAddress || 'user@example.com'}
                                </span>
                            </div>
                            
                            {!isConfirmingLogout ? (
                                <button
                                    className="flex w-full items-center gap-2 rounded-xl px-3 py-2.5 text-sm font-medium text-slate-200 transition-colors hover:bg-white/10 hover:text-white"
                                    onClick={() => setIsConfirmingLogout(true)}
                                >
                                    <LogOut className="h-4 w-4 text-slate-400" />
                                    Sign out
                                </button>
                            ) : (
                                <div className="flex flex-col gap-2 p-1">
                                    <span className="px-2 text-xs font-medium text-rose-400">Are you sure you want to sign out?</span>
                                    <div className="flex gap-2">
                                        <button
                                            className="flex-1 rounded-xl bg-rose-500/10 px-3 py-2 text-xs font-semibold text-rose-500 transition-colors hover:bg-rose-500/20"
                                            onClick={onSignOut}
                                        >
                                            Confirm
                                        </button>
                                        <button
                                            className="flex-1 rounded-xl px-3 py-2 text-xs font-semibold text-slate-300 transition-colors hover:bg-white/10"
                                            onClick={() => setIsConfirmingLogout(false)}
                                        >
                                            Cancel
                                        </button>
                                    </div>
                                </div>
                            )}
                        </div>
                    )}
                </div>
            </div>
        </header>
    );
}

export default Navbar;
