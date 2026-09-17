import React, { useState, useEffect } from 'react';
import { Prism as SyntaxHighlighter } from 'react-syntax-highlighter';
import { vscDarkPlus } from 'react-syntax-highlighter/dist/esm/styles/prism';
import { FiX, FiCopy, FiCheck, FiFileText } from 'react-icons/fi';
import { motion, AnimatePresence } from 'framer-motion';

export default function CodeViewer({ filePath, content, onClose }) {
  const [copied, setCopied] = useState(false);

  // Close on Escape key press
  useEffect(() => {
    const handleKeyDown = (e) => {
      if (e.key === 'Escape') onClose();
    };
    window.addEventListener('keydown', handleKeyDown);
    return () => window.removeEventListener('keydown', handleKeyDown);
  }, [onClose]);

  if (!filePath) return null;

  // Determine language from extension
  let language = 'javascript';
  const lowerPath = filePath.toLowerCase();
  if (lowerPath.endsWith('.ts')) language = 'typescript';
  else if (lowerPath.endsWith('.tsx')) language = 'tsx';
  else if (lowerPath.endsWith('.jsx')) language = 'jsx';
  else if (lowerPath.endsWith('.css')) language = 'css';
  else if (lowerPath.endsWith('.html')) language = 'html';
  else if (lowerPath.endsWith('.json')) language = 'json';
  else if (lowerPath.endsWith('.md')) language = 'markdown';
  else if (lowerPath.endsWith('.py')) language = 'python';

  const lineCount = content ? content.split('\n').length : 0;

  const handleCopy = async () => {
    if (!content) return;
    try {
      await navigator.clipboard.writeText(content);
      setCopied(true);
      setTimeout(() => setCopied(false), 2000);
    } catch {
      // fallback
    }
  };

  return (
    <AnimatePresence>
      <div className="fixed inset-0 mt-10 z-50 flex items-center justify-center p-4 md:p-8 bg-slate-950/80 backdrop-blur-md">
        {/* Click outside backdrop */}
        <div className="absolute inset-0" onClick={onClose} />

        <motion.div
          initial={{ opacity: 0, scale: 0.95, y: 16 }}
          animate={{ opacity: 1, scale: 1, y: 0 }}
          exit={{ opacity: 0, scale: 0.95, y: 16 }}
          transition={{ duration: 0.2, ease: 'easeOut' }}
          className="relative z-10 flex flex-col w-full max-w-5xl h-[85vh] max-h-[850px] rounded-2xl border border-white/10 bg-slate-950 shadow-2xl overflow-hidden"
        >
          {/* Header */}
          <div className="flex items-center justify-between gap-4 border-b border-white/10 bg-white/5 px-6 py-4">
            <div className="flex items-center gap-3 min-w-0">
              <div className="flex h-9 w-9 shrink-0 items-center justify-center rounded-xl border border-cyan-500/30 bg-cyan-500/10 text-cyan-400">
                <FiFileText size={18} />
              </div>
              <div className="min-w-0">
                <div className="flex items-center gap-2">
                  <h3 className="font-mono text-sm font-semibold text-white truncate max-w-lg" title={filePath}>
                    {filePath}
                  </h3>
                  <span className="rounded-md border border-cyan-500/20 bg-cyan-500/10 px-2 py-0.5 font-mono text-[10px] font-semibold text-cyan-400 uppercase tracking-wider">
                    {language}
                  </span>
                </div>
                {content !== null && (
                  <p className="font-mono text-[11px] text-slate-400 mt-0.5">
                    {lineCount} {lineCount === 1 ? 'line' : 'lines'} • {(new Blob([content]).size / 1024).toFixed(1)} KB
                  </p>
                )}
              </div>
            </div>

            <div className="flex items-center gap-2 shrink-0">
              {content !== null && (
                <button
                  onClick={handleCopy}
                  className="flex items-center gap-1.5 rounded-xl border border-white/10 bg-white/5 px-3 py-1.5 text-xs font-medium text-slate-300 transition-colors hover:bg-white/10 hover:text-white"
                >
                  {copied ? <FiCheck className="text-emerald-400" size={14} /> : <FiCopy size={14} />}
                  <span>{copied ? 'Copied!' : 'Copy Code'}</span>
                </button>
              )}
              <button
                onClick={onClose}
                className="rounded-xl border border-white/10 bg-white/5 p-2 text-slate-400 hover:bg-white/10 hover:text-white transition-colors"
                title="Close (Esc)"
              >
                <FiX size={18} />
              </button>
            </div>
          </div>

          {/* Code Body */}
          <div className="relative flex-1 overflow-auto bg-slate-950/80 p-2 scrollbar-thin scrollbar-thumb-slate-800">
            {content === null ? (
              <div className="flex flex-col items-center justify-center h-full gap-3 text-slate-400">
                <div className="h-8 w-8 animate-spin rounded-full border-2 border-cyan-400 border-t-transparent" />
                <p className="text-xs font-mono">Loading full file contents…</p>
              </div>
            ) : content.length === 0 ? (
              <div className="flex items-center justify-center h-full text-slate-500 font-mono text-xs">
                File is empty
              </div>
            ) : (
              <SyntaxHighlighter
                language={language}
                style={vscDarkPlus}
                customStyle={{
                  margin: 0,
                  padding: '1.5rem',
                  background: 'transparent',
                  fontSize: '13px',
                  lineHeight: '1.6',
                  fontFamily: 'Consolas, Monaco, "Andale Mono", "Ubuntu Mono", monospace'
                }}
                showLineNumbers={true}
                wrapLines={true}
              >
                {content}
              </SyntaxHighlighter>
            )}
          </div>
        </motion.div>
      </div>
    </AnimatePresence>
  );
}
