import DashboardLayout from '../components/DashboardLayout';
import AstExplorer from '../components/AstExplorer';
import { dashboardOptions } from '../lib/dashboardOptions';

function ArchitectureDiagramPage({ user }) {
    const selected = dashboardOptions.find(opt => opt.id === 'architecture');

    return (
        <DashboardLayout user={user}>
            <div className="mb-6 flex items-end justify-between gap-4">
                <div>
                    <p className="text-sm text-slate-500">Workspace / {selected.label}</p>
                    <h2 className="mt-2 text-2xl font-bold tracking-tight">{selected.label}</h2>
                </div>
                {!selected.active && <span className="rounded-full border border-amber-400/30 bg-amber-400/10 px-3 py-1 text-xs font-semibold text-amber-300">Coming soon</span>}
            </div>

            {selected.active ? <AstExplorer diagramType={selected.diagramType} /> : (
                <section className="flex min-h-[calc(100vh-16rem)] items-center justify-center rounded-2xl border border-dashed border-slate-800 bg-slate-900/30 p-8 text-center">
                    <div className="max-w-md">
                        <selected.icon className="mx-auto text-4xl text-slate-700" />
                        <h3 className="mt-5 text-xl font-semibold">{selected.label} is ready for your next build</h3>
                        <p className="mt-3 text-sm leading-6 text-slate-500">This workspace is reserved for {selected.description.toLowerCase()}. We’ll add the functionality here next.</p>
                    </div>
                </section>
            )}
        </DashboardLayout>
    );
}

export default ArchitectureDiagramPage;
