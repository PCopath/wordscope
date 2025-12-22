import React from 'react';
import { LucideIcon } from 'lucide-react';

interface SwissButtonProps {
  children: React.ReactNode;
  variant?: 'primary' | 'secondary' | 'accent';
  icon?: LucideIcon;
  iconPosition?: 'left' | 'right';
  onClick?: () => void;
  href?: string;
  className?: string;
  type?: 'button' | 'submit' | 'reset';
  disabled?: boolean;
  title?: string;
}

/**
 * Swiss International Style Button Component
 *
 * Design principles:
 * - Strictly rectangular (no rounded corners)
 * - Uppercase text with tracking
 * - Bold, instant color inversions on hover
 * - No shadows or gradients
 * - Functional use of Swiss Red accent
 */
export function SwissButton({
  children,
  variant = 'primary',
  icon: Icon,
  iconPosition = 'right',
  onClick,
  href,
  className = '',
  type = 'button',
  disabled = false,
  title,
}: SwissButtonProps) {
  const baseStyles = 'inline-flex items-center justify-center gap-3 px-8 py-4 font-bold text-sm uppercase tracking-widest border-4 transition-all duration-150 min-h-[44px]';

  const variantStyles = {
    primary: disabled 
      ? 'bg-muted text-black/40 border-black/40 cursor-not-allowed' 
      : 'bg-black text-white border-black hover:bg-accent hover:border-accent',
    secondary: disabled 
      ? 'bg-muted text-black/40 border-black/40 cursor-not-allowed' 
      : 'bg-white text-black border-black hover:bg-black hover:text-white',
    accent: disabled 
      ? 'bg-muted text-black/40 border-black/40 cursor-not-allowed' 
      : 'bg-accent text-white border-accent hover:bg-black hover:border-black',
  };

  const combinedClassName = `${baseStyles} ${variantStyles[variant]} ${className}`;

  const content = (
    <>
      {Icon && iconPosition === 'left' && <Icon className="w-5 h-5" />}
      <span>{children}</span>
      {Icon && iconPosition === 'right' && <Icon className="w-5 h-5" />}
    </>
  );

  if (href && !disabled) {
    return (
      <a href={href} className={combinedClassName} title={title}>
        {content}
      </a>
    );
  }

  return (
    <button 
      type={type} 
      onClick={onClick} 
      className={combinedClassName}
      disabled={disabled}
      title={title}
    >
      {content}
    </button>
  );
}

/**
 * Swiss Card Component - Rectangular container with visible borders
 */
interface SwissCardProps {
  children: React.ReactNode;
  pattern?: 'grid' | 'dots' | 'diagonal' | 'none';
  border?: boolean;
  borderWidth?: 2 | 4;
  padding?: 'sm' | 'md' | 'lg' | 'xl';
  hover?: 'invert' | 'accent' | 'lift' | 'none';
  className?: string;
}

export function SwissCard({
  children,
  pattern = 'none',
  border = true,
  borderWidth = 4,
  padding = 'lg',
  hover = 'none',
  className = '',
}: SwissCardProps) {
  const patternClass = pattern !== 'none' ? `swiss-${pattern}` : '';
  const borderClass = border ? `border-${borderWidth} border-black` : '';

  const paddingStyles = {
    sm: 'p-6',
    md: 'p-8',
    lg: 'p-12',
    xl: 'p-24',
  };

  const hoverStyles = {
    invert: 'swiss-invert-hover cursor-pointer',
    accent: 'swiss-accent-hover cursor-pointer',
    lift: 'swiss-lift-hover cursor-pointer',
    none: '',
  };

  const isFlex = className.includes('flex');
  
  return (
    <div className={`bg-white ${borderClass} ${paddingStyles[padding]} ${hoverStyles[hover]} ${className} relative`}>
      {pattern !== 'none' && (
        <div className={`absolute inset-0 ${patternClass}`} />
      )}
      <div className={`relative z-10 ${isFlex ? 'flex flex-col h-full' : ''}`}>
        {children}
      </div>
    </div>
  );
}

/**
 * Swiss Section Number - Red numbered prefix for sections
 */
interface SwissSectionNumberProps {
  number: string;
  label: string;
  className?: string;
}

export function SwissSectionNumber({ number, label, className = '' }: SwissSectionNumberProps) {
  return (
    <div className={`swiss-section-number ${className}`}>
      {number}. {label}
    </div>
  );
}

/**
 * Swiss Grid Container - Asymmetric grid layouts
 */
interface SwissGridProps {
  children: React.ReactNode;
  columns?: '1' | '2' | '3' | '4' | '8-4' | '7-5' | '5-7';
  gap?: 'sm' | 'md' | 'lg';
  className?: string;
}

export function SwissGrid({ children, columns = '2', gap = 'lg', className = '' }: SwissGridProps) {
  const columnStyles = {
    '1': 'grid-cols-1',
    '2': 'grid-cols-1 lg:grid-cols-2',
    '3': 'grid-cols-1 md:grid-cols-2 lg:grid-cols-3',
    '4': 'grid-cols-1 md:grid-cols-2 lg:grid-cols-4',
    '8-4': 'grid-cols-1 lg:grid-cols-12',
    '7-5': 'grid-cols-1 lg:grid-cols-12',
    '5-7': 'grid-cols-1 lg:grid-cols-12',
  };

  const gapStyles = {
    sm: 'gap-6',
    md: 'gap-12',
    lg: 'gap-24',
  };

  return (
    <div className={`grid ${columnStyles[columns]} ${gapStyles[gap]} ${className}`}>
      {children}
    </div>
  );
}
