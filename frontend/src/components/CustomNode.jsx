import React from 'react';
import { Handle, Position } from 'reactflow';
import { FiFileText, FiPackage, FiAlertCircle } from 'react-icons/fi';

export default function CustomNode({ data }) {
  let Icon = FiFileText;
  let className = 'custom-node file';
  
  if (data.nodeType === 'dependency') {
    Icon = FiPackage;
    className = 'custom-node dependency';
  } else if (data.nodeType === 'unresolved') {
    Icon = FiAlertCircle;
    className = 'custom-node unresolved';
  }

  return (
    <div className={className}>
      <Handle type="target" position={Position.Top} className="!bg-transparent !border-none !w-2 !h-2" />
      <Icon className="node-icon" />
      <span>{data.label}</span>
      <Handle type="source" position={Position.Bottom} className="!bg-transparent !border-none !w-2 !h-2" />
    </div>
  );
}
