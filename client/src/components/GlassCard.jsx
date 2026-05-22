import React from 'react';

export const GlassCard = ({ children, className = '', style = {}, onClick }) => {
  return (
    <div 
      className={`glass-panel ${className}`} 
      style={style}
      onClick={onClick}
    >
      {children}
    </div>
  );
};
export default GlassCard;
