import React from 'react';

export function Badge({
  children,
  variant = 'default',
  size = 'md',
  className = '',
  onClick,
}) {
  const sizeStyles = {
    sm: 'text-[11px] px-2 py-0.5',
    md: 'text-xs px-2.5 py-1',
    lg: 'text-sm px-3 py-1.5',
  };

  const variantStyles = {
    default: 'bg-[#18202C] text-text-secondary border border-surface-border',
    primary: 'bg-primary-subtle/50 text-accent border border-primary/30',
    accent: 'bg-accent-soft text-accent border border-accent/30 font-medium',
    success: 'bg-[#0F2417] text-status-success border border-[#1D4D2D]',
    warning: 'bg-[#291E0A] text-status-warning border border-[#5C4110]',
    error: 'bg-[#291114] text-status-error border border-[#591B22]',
    outline: 'bg-transparent text-text-muted border border-surface-border hover:border-surface-border-subtle',
  };

  const interactive = onClick ? 'cursor-pointer hover:border-accent transition-colors' : '';

  return (
    <span
      onClick={onClick}
      className={`inline-flex items-center font-mono rounded-full font-medium ${sizeStyles[size]} ${variantStyles[variant]} ${interactive} ${className}`}
    >
      {children}
    </span>
  );
}

