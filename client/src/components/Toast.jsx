import React, { useEffect } from 'react';

export const Toast = ({ message, type = 'success', onClose, duration = 3000 }) => {
  useEffect(() => {
    const timer = setTimeout(() => {
      onClose();
    }, duration);
    return () => clearTimeout(timer);
  }, [onClose, duration]);

  const borderGlow = type === 'success' 
    ? 'rgba(16, 185, 129, 0.4)' 
    : 'rgba(239, 68, 68, 0.4)';

  const icon = type === 'success' ? '⚡' : '⚠️';

  return (
    <div 
      className="glass-panel animate-fade-in"
      style={{
        position: 'fixed',
        bottom: '24px',
        right: '24px',
        zIndex: 9999,
        padding: '16px 24px',
        display: 'flex',
        alignItems: 'center',
        gap: '12px',
        borderLeft: `4px solid ${type === 'success' ? '#10b981' : '#ef4444'}`,
        borderColor: borderGlow,
        boxShadow: `0 8px 32px 0 rgba(0,0,0,0.5), 0 0 15px ${borderGlow}`,
        background: 'rgba(10, 15, 30, 0.85)',
      }}
    >
      <span style={{ fontSize: '20px' }}>{icon}</span>
      <div style={{ display: 'flex', flexDirection: 'column' }}>
        <p style={{ margin: 0, fontWeight: 600, fontSize: '14px', letterSpacing: '-0.01em' }}>
          {type === 'success' ? 'SUCCESS' : 'ALERT'}
        </p>
        <p style={{ margin: 0, color: '#d1d5db', fontSize: '13px' }}>{message}</p>
      </div>
      <button 
        onClick={onClose}
        style={{
          background: 'none',
          border: 'none',
          color: '#9ca3af',
          cursor: 'pointer',
          marginLeft: '12px',
          fontSize: '16px',
        }}
      >
        ✕
      </button>
    </div>
  );
};
export default Toast;
