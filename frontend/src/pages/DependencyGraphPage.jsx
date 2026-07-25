import { Network } from 'lucide-react';
import DashboardLayout from '../components/DashboardLayout';
import UnderBuilding from '../components/UnderBuilding';


function DependencyGraphPage({ user }) {
    return (
        <DashboardLayout user={user}>
            <div className="mb-6">
                <p className="text-sm text-slate-500">Workspace / Dependency Graph</p>
                <h2 className="mt-2 text-2xl font-bold tracking-tight">Dependency Graph</h2>
            </div>
            <UnderBuilding
                label="Dependency Graph"
                description="Every import and module relationship rendered as an interactive, zoomable graph. Trace connections across your entire repository at a glance."
                icon={Network}
                color="#5227FF"
            />
        </DashboardLayout>
    );
}

export default DependencyGraphPage;
