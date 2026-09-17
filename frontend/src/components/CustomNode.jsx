import { Handle, Position } from 'reactflow';
import { FiFileText, FiPackage, FiAlertCircle } from 'react-icons/fi';

export default function CustomNode({ data }) {
  let Icon = FiFileText;
  let baseStyle = 'flex min-w-[200px] items-center gap-2.5 rounded-xl border bg-slate-950/90 px-4 py-3.5 text-sm font-semibold text-white shadow-xl backdrop-blur-md transition-all hover:scale-105 hover:z-20 cursor-pointer ';
  let borderColor = 'border-cyan-400/70 shadow-cyan-950/50 hover:border-cyan-300 hover:shadow-cyan-500/20';
  let iconColor = 'text-cyan-400';
  let badgeText = data.nodeType === 'file' ? 'File (Click to view)' : null;

  if (data.nodeType === 'dependency') {
    Icon = FiPackage;
    borderColor = 'border-amber-400/70 shadow-amber-950/50 hover:border-amber-300';
    iconColor = 'text-amber-400';
    badgeText = 'pkg';
  } else if (data.nodeType === 'unresolved') {
    Icon = FiAlertCircle;
    borderColor = 'border-rose-400/70 shadow-rose-950/50 hover:border-rose-300';
    iconColor = 'text-rose-400';
    badgeText = 'unresolved';
  } else if (data.nodeType === 'architecture') {
    Icon = FiPackage;
    borderColor = 'border-violet-400/70 shadow-violet-950/50 hover:border-violet-300';
    iconColor = 'text-violet-400';
  } else if (data.nodeType === 'uml') {
    Icon = FiFileText;
    borderColor = 'border-emerald-400/70 shadow-emerald-950/50 hover:border-emerald-300';
    iconColor = 'text-emerald-400';
  }

  return (
    <div className={`${baseStyle} ${borderColor}`}>
      <Handle type="target" position={Position.Top} className="!bg-transparent !border-none !w-3 !h-3" />
      <Icon className={`shrink-0 text-base ${iconColor}`} />
      <div className="flex flex-col min-w-0 flex-1">
        <span className="truncate max-w-[240px] font-mono text-xs font-semibold text-slate-100" title={data.label}>
          {data.label}
        </span>
        {badgeText && (
          <span className="text-[10px] font-mono text-slate-400 font-normal">
            {badgeText}
          </span>
        )}
      </div>
      <Handle type="source" position={Position.Bottom} className="!bg-transparent !border-none !w-3 !h-3" />
    </div>
  );
}
