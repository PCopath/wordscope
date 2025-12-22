'use client';

import { ReactNode } from 'react';

interface HighlighterProps {
  children: ReactNode;
  color?: 'orange' | 'yellow' | 'pink' | 'green' | 'blue';
  className?: string;
}

export default function Highlighter({
  children,
  color = 'orange',
  className = ''
}: HighlighterProps) {
  const colorClasses = {
    orange: 'bg-gradient-to-r from-orange-300/70 via-orange-400/60 to-orange-300/70 dark:from-orange-400/50 dark:via-orange-500/40 dark:to-orange-400/50',
    yellow: 'bg-gradient-to-r from-yellow-300/90 via-yellow-400/85 to-yellow-300/90 dark:from-yellow-400/70 dark:via-yellow-500/60 dark:to-yellow-400/70',
    pink: 'bg-gradient-to-r from-pink-300/70 via-pink-400/60 to-pink-300/70 dark:from-pink-400/50 dark:via-pink-500/40 dark:to-pink-400/50',
    green: 'bg-gradient-to-r from-green-300/70 via-green-400/60 to-green-300/70 dark:from-green-400/50 dark:via-green-500/40 dark:to-green-400/50',
    blue: 'bg-gradient-to-r from-blue-300/70 via-blue-400/60 to-blue-300/70 dark:from-blue-400/50 dark:via-blue-500/40 dark:to-blue-400/50',
  };

  return (
    <mark
      className={`
        ${colorClasses[color]}
        relative inline-block
        px-1.5 py-0.5
        -mx-0.5
        rounded-sm
        text-gray-900 dark:text-gray-100
        font-medium
        transition-all duration-200
        highlighter-mark
        ${className}
      `}
      style={{
        boxShadow: color === 'yellow' 
          ? '0 0 15px rgba(234, 179, 8, 0.4)' 
          : '0 0 15px rgba(251, 146, 60, 0.3)',
      }}
    >
      {children}
    </mark>
  );
}
