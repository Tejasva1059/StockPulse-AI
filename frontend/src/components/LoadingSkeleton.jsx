/**
 * Loading Skeleton Component - Animated loading placeholders
 */
import React from 'react';

// Base skeleton pulse animation
const Skeleton = ({ className = '' }) => (
  <div className={`animate-pulse bg-dark-500 rounded ${className}`} />
);

// Signal Card Skeleton
export const SignalCardSkeleton = () => (
  <div className="card p-4 space-y-3">
    <div className="flex items-center justify-between">
      <Skeleton className="h-6 w-32" />
      <Skeleton className="h-5 w-16 rounded-full" />
    </div>
    <div className="flex items-center gap-2">
      <Skeleton className="h-8 w-24" />
      <Skeleton className="h-5 w-16" />
    </div>
    <div className="flex gap-2">
      <Skeleton className="h-6 w-20 rounded-full" />
      <Skeleton className="h-6 w-24 rounded-full" />
    </div>
    <div className="space-y-2">
      <Skeleton className="h-4 w-full" />
      <Skeleton className="h-4 w-3/4" />
    </div>
    <div className="flex items-center justify-between pt-2">
      <Skeleton className="h-8 w-20" />
      <Skeleton className="h-8 w-24" />
    </div>
  </div>
);

// Market Summary Skeleton
export const MarketSummarySkeleton = () => (
  <div className="card p-4 space-y-4">
    <Skeleton className="h-5 w-32" />
    <div className="space-y-3">
      {[1, 2, 3].map((i) => (
        <div key={i} className="flex items-center justify-between">
          <Skeleton className="h-4 w-24" />
          <div className="text-right space-y-1">
            <Skeleton className="h-5 w-20" />
            <Skeleton className="h-3 w-16" />
          </div>
        </div>
      ))}
    </div>
  </div>
);

// Detail Panel Skeleton
export const DetailPanelSkeleton = () => (
  <div className="p-6 space-y-6">
    {/* Header */}
    <div className="space-y-2">
      <Skeleton className="h-6 w-48" />
      <Skeleton className="h-4 w-32" />
    </div>

    {/* Price */}
    <div className="flex items-center gap-4">
      <Skeleton className="h-10 w-32" />
      <Skeleton className="h-6 w-20" />
    </div>

    {/* Chart */}
    <Skeleton className="h-48 w-full rounded-lg" />

    {/* Stats Grid */}
    <div className="grid grid-cols-2 gap-4">
      {[1, 2, 3, 4].map((i) => (
        <div key={i} className="space-y-1">
          <Skeleton className="h-3 w-16" />
          <Skeleton className="h-5 w-24" />
        </div>
      ))}
    </div>

    {/* Conviction Score */}
    <div className="space-y-3">
      <Skeleton className="h-4 w-32" />
      <Skeleton className="h-3 w-full rounded-full" />
      <div className="grid grid-cols-2 gap-2">
        {[1, 2, 3, 4].map((i) => (
          <Skeleton key={i} className="h-16 rounded-lg" />
        ))}
      </div>
    </div>
  </div>
);

// Table Row Skeleton
export const TableRowSkeleton = () => (
  <div className="flex items-center gap-4 p-4 border-b border-dark-600">
    <Skeleton className="h-10 w-10 rounded-full" />
    <div className="flex-1 space-y-2">
      <Skeleton className="h-4 w-32" />
      <Skeleton className="h-3 w-24" />
    </div>
    <Skeleton className="h-6 w-20" />
    <Skeleton className="h-6 w-16" />
  </div>
);

// Search Results Skeleton
export const SearchResultsSkeleton = () => (
  <div className="space-y-4">
    <div className="flex items-center gap-2">
      <Skeleton className="h-4 w-4 rounded-full" />
      <Skeleton className="h-4 w-48" />
    </div>
    <div className="grid grid-cols-2 gap-4">
      {[1, 2, 3, 4].map((i) => (
        <SignalCardSkeleton key={i} />
      ))}
    </div>
  </div>
);

// Generic List Skeleton
export const ListSkeleton = ({ count = 5 }) => (
  <div className="space-y-3">
    {Array.from({ length: count }).map((_, i) => (
      <div key={i} className="flex items-center gap-3">
        <Skeleton className="h-8 w-8 rounded-full" />
        <div className="flex-1 space-y-1">
          <Skeleton className="h-4 w-3/4" />
          <Skeleton className="h-3 w-1/2" />
        </div>
      </div>
    ))}
  </div>
);

export default Skeleton;
