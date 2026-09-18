import { Handle, Position } from 'reactflow';
import { FiFileText, FiPackage, FiAlertCircle, FiLayers, FiCode, FiBox } from 'react-icons/fi';

export default function CustomNode({ data }) {
  const nodeType = data.nodeType;

  /* ── 1. UML CLASS / INTERFACE / COMPONENT CARD (3-Compartment Card) ── */
  if (nodeType === 'uml') {
    const raw = data.rawNode || {};
    const entityType = raw.entityType || 'class';
    const stereotype = raw.stereotype || (entityType === 'interface' ? '<<interface>>' : entityType === 'component' ? '<<component>>' : '<<class>>');
    const entityName = raw.entityName || data.label;
    const properties = raw.properties || [];
    const methods = raw.methods || [];
    const displayProperties = properties.slice(0, 3);
    const extraProps = properties.length - displayProperties.length;
    const displayMethods = methods.slice(0, 4);
    const extraMethods = methods.length - displayMethods.length;

    const isInterface = entityType === 'interface';
    const isComponent = entityType === 'component';

    const borderColor = isInterface ? 'border-sky-400/80' : isComponent ? 'border-amber-400/80' : 'border-emerald-400/80';
    const shadowColor = isInterface ? 'shadow-sky-950/50' : isComponent ? 'shadow-amber-950/50' : 'shadow-emerald-950/50';
    const headerBg = isInterface ? 'bg-sky-500/15 border-sky-500/25 text-sky-300' : isComponent ? 'bg-amber-500/15 border-amber-500/25 text-amber-300' : 'bg-emerald-500/15 border-emerald-500/25 text-emerald-300';

    return (
      <div className={`flex flex-col min-w-[240px] max-w-[300px] rounded-xl border ${borderColor} bg-slate-950/95 shadow-2xl ${shadowColor} backdrop-blur-md transition-all hover:scale-105 hover:z-20 cursor-pointer overflow-hidden font-mono`}>
        <Handle type="target" position={Position.Top} className="!bg-transparent !border-none !w-3 !h-3" />

        {/* Compartment 1: Header / Stereotype & Entity Name */}
        <div className={`border-b px-3.5 py-2 text-center ${headerBg}`}>
          <p className="text-[9px] font-bold uppercase tracking-widest opacity-90">
            {stereotype}
          </p>
          <p className="text-xs font-bold text-white truncate mt-0.5" title={entityName}>
            {entityName}
          </p>
        </div>

        {/* Compartment 2: Attributes & Properties */}
        <div className="border-b border-white/5 bg-slate-950/80 px-3 py-2 text-[10px] space-y-1">
          <p className="text-[8px] uppercase tracking-widest text-slate-500 font-semibold mb-1">Properties</p>
          {displayProperties.length > 0 ? (
            displayProperties.map((p, idx) => (
              <div key={idx} className="truncate text-slate-300 flex items-center gap-1.5">
                <span className="text-slate-400">{p.startsWith('+') || p.startsWith('-') ? p.slice(0, 1) : '+'}</span>
                <span>{p.startsWith('+') || p.startsWith('-') ? p.slice(1).trim() : p}</span>
              </div>
            ))
          ) : (
            <p className="text-slate-500 italic text-[9px]">- none defined -</p>
          )}
          {extraProps > 0 && (
            <p className="text-[8px] text-slate-400 italic">+{extraProps} more properties…</p>
          )}
        </div>

        {/* Compartment 3: Methods & Operations */}
        <div className="bg-slate-950/95 px-3 py-2 text-[10px] space-y-1">
          <p className="text-[8px] uppercase tracking-widest text-slate-500 font-semibold mb-1">Methods</p>
          {displayMethods.length > 0 ? (
            displayMethods.map((m, idx) => (
              <div key={idx} className="truncate text-slate-200 flex items-center gap-1.5">
                <span className={isInterface ? 'text-sky-400' : isComponent ? 'text-amber-400' : 'text-emerald-400'}>
                  {m.startsWith('+') || m.startsWith('-') ? m.slice(0, 1) : '+'}
                </span>
                <span>{m.startsWith('+') || m.startsWith('-') ? m.slice(1).trim() : m}</span>
              </div>
            ))
          ) : (
            <p className="text-slate-500 italic text-[9px]">- no public methods -</p>
          )}
          {extraMethods > 0 && (
            <p className="text-[8px] text-emerald-400/80 italic mt-0.5">+{extraMethods} more methods…</p>
          )}
        </div>

        <Handle type="source" position={Position.Bottom} className="!bg-transparent !border-none !w-3 !h-3" />
      </div>
    );
  }

  /* ── 2. SYSTEM ARCHITECTURE MODULE CARD (Layered Container Box) ── */
  if (nodeType === 'architecture') {
    const raw = data.rawNode || {};
    const layer = raw.layer || 'Module';
    const tier = raw.tier ? `Tier ${raw.tier}` : 'Module';
    const fileCount = raw.fileCount || 0;
    const topFiles = raw.topFiles || (raw.files ? raw.files.slice(0, 3).map(f => f.label) : []);

    let layerAccent = 'from-purple-500/20 to-indigo-500/10 border-purple-500/40 text-purple-300';
    let badgeBg = 'bg-purple-500/20 text-purple-300 border-purple-500/30';

    if (layer.includes('UI') || layer.includes('Presentation')) {
      layerAccent = 'from-purple-600/20 to-pink-500/10 border-purple-400/50 text-purple-300';
      badgeBg = 'bg-purple-500/20 text-purple-300 border-purple-500/30';
    } else if (layer.includes('API') || layer.includes('Controller')) {
      layerAccent = 'from-sky-600/20 to-blue-500/10 border-sky-400/50 text-sky-300';
      badgeBg = 'bg-sky-500/20 text-sky-300 border-sky-500/30';
    } else if (layer.includes('Business') || layer.includes('Logic')) {
      layerAccent = 'from-emerald-600/20 to-teal-500/10 border-emerald-400/50 text-emerald-300';
      badgeBg = 'bg-emerald-500/20 text-emerald-300 border-emerald-500/30';
    } else if (layer.includes('Data') || layer.includes('Model')) {
      layerAccent = 'from-amber-600/20 to-yellow-500/10 border-amber-400/50 text-amber-300';
      badgeBg = 'bg-amber-500/20 text-amber-300 border-amber-500/30';
    } else if (layer.includes('Utilities') || layer.includes('Shared')) {
      layerAccent = 'from-slate-600/20 to-slate-500/10 border-slate-400/50 text-slate-300';
      badgeBg = 'bg-slate-500/20 text-slate-300 border-slate-500/30';
    }

    return (
      <div className="flex flex-col min-w-[260px] max-w-[320px] rounded-2xl border border-white/15 bg-gradient-to-b from-slate-900/95 to-slate-950/95 p-4 shadow-2xl shadow-purple-950/30 backdrop-blur-xl transition-all hover:scale-105 hover:border-purple-400/60 hover:shadow-purple-500/20 hover:z-20 cursor-pointer">
        <Handle type="target" position={Position.Top} className="!bg-transparent !border-none !w-3 !h-3" />

        {/* Top bar with layer & tier tags */}
        <div className="flex items-center justify-between gap-2 mb-2.5">
          <span className={`inline-flex items-center gap-1 rounded-md px-2 py-0.5 text-[9px] font-mono font-semibold uppercase tracking-wider border ${badgeBg}`}>
            <FiLayers size={10} /> {layer}
          </span>
          <span className="rounded bg-white/5 border border-white/10 px-1.5 py-0.5 font-mono text-[9px] text-slate-400">
            {tier}
          </span>
        </div>

        {/* Module Title */}
        <div className="flex items-center gap-2 mb-3">
          <div className="flex h-7 w-7 shrink-0 items-center justify-center rounded-lg bg-purple-500/15 border border-purple-500/30 text-purple-400">
            <FiBox size={14} />
          </div>
          <div className="min-w-0 flex-1">
            <p className="font-mono text-sm font-bold text-white truncate" title={data.label}>
              {data.label}
            </p>
          </div>
        </div>

        {/* Files preview list */}
        <div className="rounded-xl bg-black/40 border border-white/5 p-2 space-y-1 mb-2.5">
          <div className="flex items-center justify-between text-[9px] font-mono text-slate-400 mb-1">
            <span>Files ({fileCount})</span>
            <span className="text-[8px] text-slate-500">Click to inspect</span>
          </div>
          {topFiles.slice(0, 3).map((f, idx) => (
            <div key={idx} className="flex items-center gap-1.5 text-[10px] font-mono text-slate-300 truncate">
              <FiFileText size={10} className="shrink-0 text-slate-400" />
              <span className="truncate">{f}</span>
            </div>
          ))}
          {fileCount > 3 && (
            <p className="text-[9px] font-mono text-purple-400/80 pt-0.5">+{fileCount - 3} more files…</p>
          )}
        </div>

        <Handle type="source" position={Position.Bottom} className="!bg-transparent !border-none !w-3 !h-3" />
      </div>
    );
  }

  /* ── 3. ALL OTHER NODE TYPES (DEPENDENCY GRAPH - KEPT 100% UNCHANGED) ── */
  let Icon = FiFileText;
  let baseStyle = 'flex min-w-[200px] items-center gap-2.5 rounded-xl border bg-slate-950/90 px-4 py-3.5 text-sm font-semibold text-white shadow-xl backdrop-blur-md transition-all hover:scale-105 hover:z-20 cursor-pointer ';
  let borderColor = 'border-cyan-400/70 shadow-cyan-950/50 hover:border-cyan-300 hover:shadow-cyan-500/20';
  let iconColor = 'text-cyan-400';
  let badgeText = nodeType === 'file' ? 'File (Click to view)' : null;

  if (nodeType === 'dependency') {
    Icon = FiPackage;
    borderColor = 'border-amber-400/70 shadow-amber-950/50 hover:border-amber-300';
    iconColor = 'text-amber-400';
    badgeText = 'pkg';
  } else if (nodeType === 'unresolved') {
    Icon = FiAlertCircle;
    borderColor = 'border-rose-400/70 shadow-rose-950/50 hover:border-rose-300';
    iconColor = 'text-rose-400';
    badgeText = 'unresolved';
  }

  return (
    <div className={`${baseStyle} ${borderColor}`}>
      <Handle type="target" position={Position.Top} className="!bg-transparent !border-none !w-3 !h-3" />
      <Icon className={`shrink-0 text-base ${iconColor}`} />
      <div className="flex flex-col min-w-0 flex-1">
        <div className="flex items-center justify-between gap-2">
          <span className="truncate max-w-[220px] font-mono text-xs font-bold text-slate-100" title={data.label}>
            {data.label}
          </span>
        </div>
        {badgeText && (
          <span className="text-[10px] font-mono text-slate-400 font-normal mt-0.5">
            {badgeText}
          </span>
        )}
      </div>
      <Handle type="source" position={Position.Bottom} className="!bg-transparent !border-none !w-3 !h-3" />
    </div>
  );
}
