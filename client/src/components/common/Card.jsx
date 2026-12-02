import React from 'react';

export function Card({
  children,
  className = '',
  elevated = false,
  hoverable = false,
  onClick,
  ...props
}) {
  const bgClass = elevated ? 'bg-surface-elevated' : 'bg-surface-card';
  const hoverClass = hoverable
    ? 'hover:border-accent/40 hover:shadow-card-hover hover:-translate-y-0.5 cursor-pointer transition-smooth'
    : '';

  return (
    <div
      onClick={onClick}
      className={`rounded-card border border-surface-border ${bgClass} ${hoverClass} ${className}`}
      {...props}
    >
      {children}
    </div>
  );
}

