import { useEffect, useState } from 'react';
import { useAuth, useUser } from '@clerk/clerk-react';
import DashboardHomePage from './pages/DashboardHomePage';
import OverviewPage from './pages/OverviewPage';
import DependencyGraphPage from './pages/DependencyGraphPage';
import ArchitectureDiagramPage from './pages/ArchitectureDiagramPage';
import UMLClassDiagramPage from './pages/UMLClassDiagramPage';
import CodeQualityPage from './pages/CodeQualityPage';
import LandingPage from './pages/LandingPage';
import SignupPage from './pages/SignupPage';
import { useBackendAuth } from './hooks/useBackendAuth';
import { navigate } from './lib/navigation';

function App() {
    const { isLoaded, isSignedIn, getToken } = useAuth();
    const { user } = useUser();
    const [path, setPath] = useState(window.location.pathname);
    const { isBackendAuthenticated, error: authError } = useBackendAuth({ isLoaded, isSignedIn, getToken, user });

    useEffect(() => {
        const handlePopState = () => setPath(window.location.pathname);
        window.addEventListener('popstate', handlePopState);
        return () => window.removeEventListener('popstate', handlePopState);
    }, []);

    useEffect(() => {
        if (isLoaded && isSignedIn && isBackendAuthenticated && !path.startsWith('/home')) {
            navigate('/home');
        }
    }, [isBackendAuthenticated, isLoaded, isSignedIn, path]);

    if (!isLoaded) {
        return <main className="flex min-h-screen items-center justify-center bg-slate-950 text-slate-300">Loading...</main>;
    }

    if (!isSignedIn) {
        return path === '/sign-up' ? <SignupPage /> : <LandingPage onNavigate={navigate} />;
    }

    if (authError) {
        return (
            <main className="flex min-h-screen items-center justify-center bg-slate-950 px-6 text-white">
                <section className="w-full max-w-md rounded-3xl border border-red-500/30 bg-slate-900 p-8">
                    <p className="text-xs font-bold tracking-[0.3em] text-red-300">AUTHENTICATION ERROR</p>
                    <h1 className="mt-4 text-3xl font-bold">We could not finish signing you in.</h1>
                    <p className="mt-3 text-slate-400">{authError}</p>
                    <button className="mt-6 rounded-xl bg-cyan-400 px-4 py-3 font-semibold text-slate-950" onClick={() => window.location.reload()}>Try again</button>
                </section>
            </main>
        );
    }

    if (!isBackendAuthenticated || !path.startsWith('/home')) {
        return <main className="flex min-h-screen items-center justify-center bg-slate-950 text-slate-300">Preparing your workspace...</main>;
    }

    switch (path) {
        case '/home':
            return <DashboardHomePage user={user} />;
        case '/home/overview':
            return <OverviewPage user={user} />;
        case '/home/dependency':
            return <DependencyGraphPage user={user} />;
        case '/home/architecture':
            return <ArchitectureDiagramPage user={user} />;
        case '/home/uml':
            return <UMLClassDiagramPage user={user} />;
        case '/home/quality':
            return <CodeQualityPage user={user} />;
        default:
            return <DashboardHomePage user={user} />;
    }
}

export default App;
