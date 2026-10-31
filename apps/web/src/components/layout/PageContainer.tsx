'use client';

import React from 'react';

export interface PageContainerProps {
  children: React.ReactNode;
  actions?: React.ReactNode;
  meta?: React.ReactNode;
  maxWidth?: string;
  className?: string;
}

export const PageContainer: React.FC<PageContainerProps> = ({
  children,
  actions,
  meta,
  maxWidth = 'max-w-6xl',
  className = '',
}) => {
  const hasControls = Boolean(actions || meta);

  return (
    <main className={`w-full mx-auto py-6 sm:py-8 px-4 sm:px-6 ${maxWidth} ${className}`}>
      {/* Optional Top Controls Row */}
      {hasControls && (
        <div className="flex flex-wrap items-center justify-between gap-3 mb-6">
          <div className="flex flex-wrap items-center gap-2">{actions}</div>
          <div className="flex items-center gap-2">{meta}</div>
        </div>
      )}

      {/* Content Container */}
      <div className="space-y-6">{children}</div>
    </main>
  );
};

export default PageContainer;
