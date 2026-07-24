import ReactMarkdown from 'react-markdown';
import remarkGfm from 'remark-gfm';
import { FiCode, FiFileText, FiLayers } from 'react-icons/fi';

export default function RepoOverview({ analysisData, techStack, readme }) {
    if (!analysisData) {
        return (
            <div className="flex h-full min-h-[400px] flex-col items-center justify-center rounded-2xl border border-dashed border-slate-800 bg-slate-900/30 p-8 text-center text-slate-400">
                <FiLayers className="mb-4 text-4xl text-slate-700" />
                <p>No repository analyzed yet.</p>
                <p className="mt-1 text-sm text-slate-500">Analyze a repository to view its overview here.</p>
            </div>
        );
    }

    return (
        <div className="flex flex-col gap-6 lg:flex-row lg:items-start lg:gap-8 h-full">
            <div className="flex-1 space-y-6 overflow-y-auto max-h-[calc(100vh-14rem)] pr-2 custom-scrollbar">
                {/* Tech Stack Section */}
                <div className="rounded-2xl border border-slate-800 bg-slate-900/50 p-6">
                    <h3 className="mb-4 flex items-center gap-2 text-lg font-semibold text-white">
                        <FiCode className="text-cyan-400" />
                        Tech Stack
                    </h3>
                    {techStack && techStack.length > 0 ? (
                        <div className="flex flex-wrap gap-2">
                            {techStack.map((tech) => (
                                <span
                                    key={tech}
                                    className="rounded-full border border-cyan-400/20 bg-cyan-400/10 px-3 py-1 text-sm font-medium text-cyan-300"
                                >
                                    {tech}
                                </span>
                            ))}
                        </div>
                    ) : (
                        <p className="text-sm text-slate-400">No specific technologies detected.</p>
                    )}
                </div>

                {/* README Section */}
                <div className="rounded-2xl border border-slate-800 bg-slate-900/50 p-6">
                    <h3 className="mb-4 flex items-center gap-2 text-lg font-semibold text-white">
                        <FiFileText className="text-cyan-400" />
                        README.md
                    </h3>
                    {readme ? (
                        <div className="prose prose-invert max-w-none prose-pre:bg-slate-950 prose-pre:border prose-pre:border-slate-800 prose-a:text-cyan-400">
                            <ReactMarkdown remarkPlugins={[remarkGfm]}>
                                {readme}
                            </ReactMarkdown>
                        </div>
                    ) : (
                        <p className="text-sm text-slate-400">No README.md found in the repository root.</p>
                    )}
                </div>
            </div>
        </div>
    );
}
