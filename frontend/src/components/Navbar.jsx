import { FiMenu, FiX } from 'react-icons/fi';

function Navbar({ user, menuOpen, onMenuToggle, onSignOut }) {
    return (
        <header className="flex h-20 items-center justify-between border-b border-slate-800 px-5 lg:px-8">
            <div className="flex items-center gap-3">
                <button className="rounded-lg p-2 text-slate-400 hover:bg-slate-800 lg:hidden" onClick={onMenuToggle} aria-label="Toggle dashboard menu">
                    {menuOpen ? <FiX /> : <FiMenu />}
                </button>
                <div>
                    <p className="text-xs font-bold tracking-[0.3em] text-cyan-400">REPOXRAY</p>
                    <h1 className="mt-1 text-lg font-semibold text-white">Developer dashboard</h1>
                </div>
            </div>
            <div className="flex items-center gap-4 text-sm text-slate-400">
                <span className="hidden sm:inline">{user?.firstName || user?.primaryEmailAddress?.emailAddress}</span>
                <button className="font-semibold text-white transition hover:text-cyan-400" onClick={onSignOut}>Sign out</button>
            </div>
        </header>
    );
}

export default Navbar;
