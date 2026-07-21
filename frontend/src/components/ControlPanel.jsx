import { useState } from 'react';
import { FiSearch, FiLoader, FiGithub, FiFolder, FiCheckCircle } from 'react-icons/fi';

export default function ControlPanel({ onAnalyze, loading, analysisData }) {
  const [url, setUrl] = useState('');

  const handleSubmit = (e) => {
    e.preventDefault();
    if (url.trim()) {
      onAnalyze(url.trim());
    }
  };

  return (
    <div className="absolute left-6 top-6 z-10 flex w-[min(380px,calc(100%-3rem))] flex-col gap-5 rounded-2xl border border-slate-700 bg-slate-900/90 p-6 shadow-2xl shadow-slate-950/50 backdrop-blur-xl">
      <div>
        <h1 className="mb-2 flex items-center gap-2 text-2xl font-bold text-white">
          <FiSearch className="text-cyan-400" /> RepoXRay
        </h1>
        <p className="text-sm text-slate-400">
          Visualize code dependencies using AST parsing.
        </p>
      </div>

      <form onSubmit={handleSubmit} className="flex flex-col gap-3">
        <div className="relative">
          <FiGithub className="absolute left-3 top-1/2 -translate-y-1/2 text-slate-500" />
          <input
            type="text"
            className="w-full rounded-lg border border-slate-700 bg-slate-950/70 py-3 pl-9 pr-4 text-sm text-white outline-none transition placeholder:text-slate-500 focus:border-cyan-400 focus:ring-2 focus:ring-cyan-400/20 disabled:opacity-50"
            placeholder="https://github.com/user/repo"
            value={url}
            onChange={(e) => setUrl(e.target.value)}
            disabled={loading}
          />
        </div>
        <button type="submit" className="flex items-center justify-center gap-2 rounded-lg bg-cyan-400 px-4 py-3 font-semibold text-slate-950 transition hover:bg-cyan-300 disabled:cursor-not-allowed disabled:bg-slate-700 disabled:text-slate-400" disabled={loading || !url}>
          {loading ? (
            <>
              <FiLoader className="animate-spin" />
              Scanning Repository...
            </>
          ) : (
            'Scan Dependencies'
          )}
        </button>
      </form>

      {analysisData && !loading && (
        <div className="mt-2 rounded-xl border border-slate-700 bg-slate-950/50 p-4">
          <h3 className="mb-3 flex items-center gap-1.5 text-sm font-semibold text-emerald-400">
            <FiCheckCircle /> Analysis Complete
          </h3>
          <div className="grid grid-cols-2 gap-3">
            <div>
              <p className="mb-1 text-xs text-slate-500">Repository</p>
              <p className="text-sm font-medium text-white">{analysisData.repoName}</p>
            </div>
            <div>
              <p className="mb-1 text-xs text-slate-500">Files Scanned</p>
              <p className="flex items-center gap-1 text-sm font-medium text-white">
                <FiFolder className="text-cyan-400" /> {analysisData.totalFiles}
              </p>
            </div>
          </div>
        </div>
      )}

    </div>
  );
}
