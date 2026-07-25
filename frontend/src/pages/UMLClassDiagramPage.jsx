import { Activity } from 'lucide-react';
import DashboardLayout from '../components/DashboardLayout';
import UnderBuilding from '../components/UnderBuilding';


function UMLClassDiagramPage({ user }) {
    return (
        <DashboardLayout user={user}>
            <div className="mb-6">
                <p className="text-sm text-slate-500">Workspace / UML Class Diagram</p>
                <h2 className="mt-2 text-2xl font-bold tracking-tight">UML Class Diagram</h2>
            </div>
            <UnderBuilding
                label="UML Class Diagram"
                description="Explore all classes, interfaces, and inheritance chains — auto-generated from your codebase and always perfectly in sync with your actual code."
                icon={Activity}
                color="#A6C8FF"
            />
        </DashboardLayout>
    );
}

export default UMLClassDiagramPage;
