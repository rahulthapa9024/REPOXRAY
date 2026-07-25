import { Box } from 'lucide-react';
import DashboardLayout from '../components/DashboardLayout';
import UnderBuilding from '../components/UnderBuilding';


function ArchitectureDiagramPage({ user }) {
    return (
        <DashboardLayout user={user}>
            <div className="mb-6">
                <p className="text-sm text-slate-500">Workspace / Architecture Diagram</p>
                <h2 className="mt-2 text-2xl font-bold tracking-tight">Architecture Diagram</h2>
            </div>
            <UnderBuilding
                label="Architecture Diagram"
                description="Group modules, services, and folders into a layered architecture view. Instantly understand how your entire system is structured end-to-end."
                icon={Box}
                color="#FF9FFC"
            />
        </DashboardLayout>
    );
}

export default ArchitectureDiagramPage;
