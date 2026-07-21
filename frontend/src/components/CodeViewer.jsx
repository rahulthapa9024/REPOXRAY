import React from 'react';
import { Prism as SyntaxHighlighter } from 'react-syntax-highlighter';
import { vscDarkPlus } from 'react-syntax-highlighter/dist/esm/styles/prism';
import { FiX } from 'react-icons/fi';

export default function CodeViewer({ filePath, content, onClose }) {
  // Determine language from extension, default to javascript
  let language = 'javascript';
  if (filePath.endsWith('.ts') || filePath.endsWith('.tsx')) language = 'typescript';
  if (filePath.endsWith('.css')) language = 'css';
  if (filePath.endsWith('.html')) language = 'html';
  if (filePath.endsWith('.json')) language = 'json';

  return (
    <div style={{
      position: 'absolute',
      top: '24px',
      right: '24px',
      bottom: '24px',
      width: '600px',
      zIndex: 20,
      display: 'flex',
      flexDirection: 'column'
    }} className="glass-panel">
      
      {/* Header */}
      <div style={{
        padding: '16px 20px',
        borderBottom: '1px solid var(--panel-border)',
        display: 'flex',
        justifyContent: 'space-between',
        alignItems: 'center',
        background: 'rgba(0,0,0,0.2)',
        borderTopLeftRadius: '20px',
        borderTopRightRadius: '20px'
      }}>
        <h3 style={{ fontSize: '14px', fontWeight: '600', color: 'var(--accent-color)', wordBreak: 'break-all', paddingRight: '12px' }}>
          {filePath}
        </h3>
        <button 
          onClick={onClose}
          style={{
            background: 'transparent',
            border: 'none',
            color: 'var(--text-secondary)',
            cursor: 'pointer',
            display: 'flex',
            padding: '4px'
          }}
        >
          <FiX size={20} />
        </button>
      </div>

      {/* Code Area */}
      <div style={{ flex: 1, overflow: 'auto', padding: '0' }}>
        {content === null ? (
          <div style={{ display: 'flex', justifyContent: 'center', alignItems: 'center', height: '100%', color: 'var(--text-secondary)' }}>
            Loading file...
          </div>
        ) : (
          <SyntaxHighlighter 
            language={language} 
            style={vscDarkPlus}
            customStyle={{
              margin: 0,
              padding: '20px',
              background: 'transparent',
              fontSize: '13px',
              fontFamily: 'Consolas, Monaco, "Andale Mono", "Ubuntu Mono", monospace'
            }}
            showLineNumbers={true}
            wrapLines={true}
          >
            {content}
          </SyntaxHighlighter>
        )}
      </div>
    </div>
  );
}
