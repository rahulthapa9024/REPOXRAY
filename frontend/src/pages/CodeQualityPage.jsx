import { HeartPulse } from 'lucide-react';
import DashboardLayout from '../components/DashboardLayout';
import UnderBuilding from '../components/UnderBuilding';


function CodeQualityPage({ user }) {
    return (
        <DashboardLayout user={user}>
            <div className="mb-6">
                <p className="text-sm text-slate-500">Workspace / Code Quality</p>
                <h2 className="mt-2 text-2xl font-bold tracking-tight">Code Quality</h2>
            </div>
            <UnderBuilding
                label="Code Quality"
                description="Track complexity hotspots, code smells, and maintainability signals across your repo. AI-generated refactor suggestions before they turn into tech debt."
                icon={HeartPulse}
                color="#FF9FFC"
            />
        </DashboardLayout>
    );
}

export default CodeQualityPage;
