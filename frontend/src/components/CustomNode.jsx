import { Handle, Position } from 'reactflow';
import { FiFileText, FiPackage, FiAlertCircle } from 'react-icons/fi';

export default function CustomNode({ data }) {
  let Icon = FiFileText;
  let className = 'flex min-w-[150px] items-center gap-2 rounded-lg border border-cyan-400 bg-slate-950 px-4 py-3 text-xs font-medium text-white shadow-lg shadow-cyan-950/30';
  
  if (data.nodeType === 'dependency') {
    Icon = FiPackage;
    className = 'flex min-w-[150px] items-center gap-2 rounded-lg border border-amber-400 bg-slate-950 px-4 py-3 text-xs font-medium text-white shadow-lg shadow-amber-950/30';
  } else if (data.nodeType === 'unresolved') {
    Icon = FiAlertCircle;
    className = 'flex min-w-[150px] items-center gap-2 rounded-lg border border-rose-400 bg-slate-950 px-4 py-3 text-xs font-medium text-white shadow-lg shadow-rose-950/30';
  } else if (data.nodeType === 'architecture') {
    Icon = FiPackage;
    className = 'flex min-w-[190px] items-center gap-2 rounded-lg border border-violet-400 bg-slate-950 px-4 py-3 text-xs font-medium text-white shadow-lg shadow-violet-950/30';
  } else if (data.nodeType === 'uml') {
    Icon = FiFileText;
    className = 'flex min-w-[220px] items-start gap-2 rounded-lg border border-emerald-400 bg-slate-950 px-4 py-3 text-xs font-medium text-white shadow-lg shadow-emerald-950/30';
  }

  return (
    <div className={className}>
      <Handle type="target" position={Position.Top} className="!bg-transparent !border-none !w-2 !h-2" />
      <Icon className="mt-0.5 shrink-0 text-cyan-300" />
      <span className="max-w-[260px] whitespace-pre-line">{data.label}</span>
      <Handle type="source" position={Position.Bottom} className="!bg-transparent !border-none !w-2 !h-2" />
    </div>
  );
}
