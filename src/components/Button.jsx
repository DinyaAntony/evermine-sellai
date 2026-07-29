import React from 'react';

/**
 * Button component.
 *
 * Props:
 *   - variant: 'primary' | 'secondary' | 'ghost'
 *   - size: 'sm' | 'md' | 'lg'
 *   - className: additional classes
 *   - children, ...rest
 */
export default function Button({
  variant = 'primary',
  size = 'md',
  className = '',
  children,
  ...rest
}) {
  const variantClass = {
    primary: 'btn-primary',
    secondary: 'btn-secondary',
    ghost: 'btn-ghost',
  }[variant];

  const sizeClass = {
    sm: 'btn-sm',
    md: 'btn-md',
    lg: 'btn-lg',
  }[size];

  return (
    <button className={`${variantClass} ${sizeClass} ${className}`} {...rest}>
      {children}
    </button>
  );
}
