import React, { useState } from 'react';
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
    <div className="glass-panel" style={{
      position: 'absolute',
      top: '24px',
      left: '24px',
      width: '380px',
      padding: '24px',
      zIndex: 10,
      display: 'flex',
      flexDirection: 'column',
      gap: '20px'
    }}>
      <div>
        <h1 style={{ fontSize: '24px', fontWeight: '700', marginBottom: '8px', display: 'flex', alignItems: 'center', gap: '8px' }}>
          <FiSearch color="var(--accent-color)" /> RepoXRay
        </h1>
        <p style={{ fontSize: '14px', color: 'var(--text-secondary)' }}>
          Visualize code dependencies using AST parsing.
        </p>
      </div>

      <form onSubmit={handleSubmit} style={{ display: 'flex', flexDirection: 'column', gap: '12px' }}>
        <div style={{ position: 'relative' }}>
          <FiGithub style={{ position: 'absolute', left: '12px', top: '50%', transform: 'translateY(-50%)', color: 'var(--text-secondary)' }} />
          <input
            type="text"
            className="input-field"
            style={{ paddingLeft: '36px' }}
            placeholder="https://github.com/user/repo"
            value={url}
            onChange={(e) => setUrl(e.target.value)}
            disabled={loading}
          />
        </div>
        <button type="submit" className="btn" disabled={loading || !url}>
          {loading ? (
            <>
              <FiLoader className="animate-pulse" style={{ animation: 'spin 1s linear infinite' }} /> 
              Scanning Repository...
            </>
          ) : (
            'Scan Dependencies'
          )}
        </button>
      </form>

      {analysisData && !loading && (
        <div style={{ 
          marginTop: '8px', 
          padding: '16px', 
          background: 'rgba(0,0,0,0.2)', 
          borderRadius: '12px',
          border: '1px solid var(--panel-border)'
        }}>
          <h3 style={{ fontSize: '14px', fontWeight: '600', marginBottom: '12px', display: 'flex', alignItems: 'center', gap: '6px', color: 'var(--success-color)' }}>
            <FiCheckCircle /> Analysis Complete
          </h3>
          <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '12px' }}>
            <div>
              <p style={{ fontSize: '12px', color: 'var(--text-secondary)', marginBottom: '4px' }}>Repository</p>
              <p style={{ fontSize: '14px', fontWeight: '500' }}>{analysisData.repoName}</p>
            </div>
            <div>
              <p style={{ fontSize: '12px', color: 'var(--text-secondary)', marginBottom: '4px' }}>Files Scanned</p>
              <p style={{ fontSize: '14px', fontWeight: '500', display: 'flex', alignItems: 'center', gap: '4px' }}>
                <FiFolder color="var(--accent-color)" /> {analysisData.totalFiles}
              </p>
            </div>
          </div>
        </div>
      )}

      {/* Adding a spin keyframe just for the loader if it wasn't added in global CSS */}
      <style>{`
        @keyframes spin {
          from { transform: rotate(0deg); }
          to { transform: rotate(360deg); }
        }
      `}</style>
    </div>
  );
}
