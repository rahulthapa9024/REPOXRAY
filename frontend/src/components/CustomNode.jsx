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
  }

  return (
    <div className={className}>
      <Handle type="target" position={Position.Top} className="!bg-transparent !border-none !w-2 !h-2" />
      <Icon className="shrink-0 text-cyan-300" />
      <span className="max-w-[180px] truncate">{data.label}</span>
      <Handle type="source" position={Position.Bottom} className="!bg-transparent !border-none !w-2 !h-2" />
    </div>
  );
}
