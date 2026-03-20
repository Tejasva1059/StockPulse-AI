/**
 * Live Mode Indicator - Shows live market status with auto-refresh
 */
import React, { useState, useEffect } from 'react';
import { Radio, Pause, Play, RefreshCw } from 'lucide-react';

const LiveModeIndicator = ({ isLive, onToggle, lastUpdated, newSignalCount }) => {
  const [dots, setDots] = useState('');

  useEffect(() => {
    if (!isLive) return;

    const interval = setInterval(() => {
      setDots((prev) => (prev.length >= 3 ? '' : prev + '.'));
    }, 500);

    return () => clearInterval(interval);
  }, [isLive]);

  const formatTime = (isoString) => {
    if (!isoString) return '';
    const date = new Date(isoString);
    return date.toLocaleTimeString('en-IN', {
      hour: '2-digit',
      minute: '2-digit',
      second: '2-digit',
    });
  };

  return (
    <div className="flex items-center gap-3">
      {/* Live Indicator */}
      <button
        onClick={onToggle}
        className={`flex items-center gap-2 px-3 py-1.5 rounded-lg transition-all ${
          isLive
            ? 'bg-primary/20 text-primary border border-primary/30'
            : 'bg-dark-600 text-gray-400 border border-dark-500 hover:border-dark-400'
        }`}
      >
        {isLive ? (
          <>
            <span className="relative flex h-2 w-2">
              <span className="animate-ping absolute inline-flex h-full w-full rounded-full bg-primary opacity-75"></span>
              <span className="relative inline-flex rounded-full h-2 w-2 bg-primary"></span>
            </span>
            <span className="text-sm font-medium">LIVE{dots}</span>
            <Pause className="w-3.5 h-3.5" />
          </>
        ) : (
          <>
            <Radio className="w-4 h-4" />
            <span className="text-sm font-medium">Go Live</span>
            <Play className="w-3.5 h-3.5" />
          </>
        )}
      </button>

      {/* New Signal Badge */}
      {isLive && newSignalCount > 0 && (
        <div className="flex items-center gap-1.5 px-2.5 py-1 bg-warning/20 text-warning rounded-full text-xs font-medium animate-pulse">
          <RefreshCw className="w-3 h-3" />
          {newSignalCount} new
        </div>
      )}

      {/* Last Updated */}
      {lastUpdated && (
        <span className="text-xs text-gray-500">
          Updated: {formatTime(lastUpdated)}
        </span>
      )}
    </div>
  );
};

export default LiveModeIndicator;
