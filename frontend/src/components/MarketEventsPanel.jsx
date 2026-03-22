import React from 'react';
import { Globe, RefreshCw, ExternalLink } from 'lucide-react';

const sourceBadgeClass = (source) => {
  if (source === 'NSE') return 'bg-primary/20 text-primary border-primary/30';
  if (source === 'BSE') return 'bg-secondary/20 text-secondary border-secondary/30';
  if (source === 'SEBI') return 'bg-warning/20 text-warning border-warning/30';
  return 'bg-dark-500 text-gray-300 border-dark-400';
};

const MarketEventsPanel = ({ events = [], status = null, loading = false, onRefresh }) => {
  return (
    <div className="card">
      <div className="flex items-center justify-between mb-3">
        <h3 className="font-semibold text-gray-100 flex items-center gap-2">
          <Globe className="w-4 h-4 text-primary" />
          Live Market Events
        </h3>
        <button
          onClick={onRefresh}
          disabled={loading}
          className="text-xs px-2.5 py-1 rounded-md border border-dark-400 text-gray-300 hover:bg-dark-500 transition-colors disabled:opacity-60"
        >
          <span className="inline-flex items-center gap-1">
            <RefreshCw className={`w-3.5 h-3.5 ${loading ? 'animate-spin' : ''}`} />
            Refresh
          </span>
        </button>
      </div>

      {status && (
        <div className="text-[11px] text-gray-500 mb-3">
          {status.total_events || 0} events • Sources: {(status.available_sources || []).join(', ') || 'N/A'}
        </div>
      )}

      {events.length === 0 ? (
        <p className="text-sm text-gray-500">No external events available right now.</p>
      ) : (
        <div className="space-y-2 max-h-80 overflow-y-auto pr-1">
          {events.slice(0, 8).map((event, idx) => (
            <div key={`${event.source}-${event.headline}-${idx}`} className="bg-dark-600/40 border border-dark-500 rounded-lg p-2.5">
              <div className="flex items-center justify-between gap-2 mb-1.5">
                <span className={`text-[11px] px-2 py-0.5 rounded-full border ${sourceBadgeClass(event.source)}`}>
                  {event.source}
                </span>
                <span className="text-[11px] text-gray-500 truncate">{event.category}</span>
              </div>
              <p className="text-xs text-gray-200 leading-relaxed">{event.headline}</p>
              <div className="mt-1.5 flex items-center justify-between gap-2">
                <span className="text-[11px] text-gray-500 truncate">{event.symbol || 'General market'}</span>
                {event.url ? (
                  <a
                    href={event.url}
                    target="_blank"
                    rel="noreferrer"
                    className="text-[11px] inline-flex items-center gap-1 text-primary hover:text-primary/80"
                  >
                    Source <ExternalLink className="w-3 h-3" />
                  </a>
                ) : null}
              </div>
            </div>
          ))}
        </div>
      )}
    </div>
  );
};

export default MarketEventsPanel;
