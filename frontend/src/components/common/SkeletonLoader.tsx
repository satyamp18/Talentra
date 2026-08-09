import React from 'react';
import { Compass } from 'lucide-react';

interface SkeletonLoaderProps {
  message?: string;
  count?: number;
}

export const SkeletonLoader: React.FC<SkeletonLoaderProps> = ({ 
  message = "Finding opportunities that fit your potential...",
  count = 3 
}) => {
  return (
    <div className="w-full py-8 space-y-6">
      <div className="flex items-center justify-center gap-3 text-secondary-text animate-pulse">
        <Compass className="w-5 h-5 animate-spin text-primary-brand" />
        <span className="text-sm font-medium">{message}</span>
      </div>
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
        {Array.from({ length: count }).map((_, i) => (
          <div key={i} className="bg-card border border-border rounded-xl p-6 space-y-4 animate-pulse">
            <div className="flex justify-between items-start">
              <div className="w-20 h-6 bg-bg-secondary rounded-lg"></div>
              <div className="w-24 h-7 bg-bg-secondary rounded-lg"></div>
            </div>
            <div className="h-6 bg-bg-secondary rounded w-3/4"></div>
            <div className="h-4 bg-bg-secondary rounded w-1/2"></div>
            <div className="space-y-2 pt-2">
              <div className="h-3 bg-bg-secondary rounded w-full"></div>
              <div className="h-3 bg-bg-secondary rounded w-5/6"></div>
            </div>
            <div className="flex gap-2 pt-4">
              <div className="w-16 h-5 bg-bg-secondary rounded-full"></div>
              <div className="w-16 h-5 bg-bg-secondary rounded-full"></div>
            </div>
          </div>
        ))}
      </div>
    </div>
  );
};
