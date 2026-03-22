import React from 'react';
import { History, RefreshCw, Clock3, Database, Archive } from 'lucide-react';

const formatStamp = (value) => {
  if (!value) return 'N/A';
  const date = new Date(value);
  if (Number.isNaN(date.getTime())) return value;
  return date.toLocaleString();
};

const SignalsHistoryPanel = ({ items }) => (
  <div className="bg-dark-600/40 border border-dark-500 rounded-lg p-3">
    <div className="flex items-center gap-2 mb-2">
      <Database className="w-4 h-4 text-primary" />
      <h4 className="text-sm font-medium text-gray-200">Signals History</h4>
    </div>
    {items.length === 0 ? (
      <p className="text-xs text-gray-500">No persisted signal snapshots yet.</p>
    ) : (
      <div className="space-y-2 max-h-48 overflow-y-auto pr-1">
        {items.slice(0, 8).map((item, idx) => (
          <div key={`${item.signal_id || item.stock_symbol}-${idx}`} className="text-xs border border-dark-500 rounded-md p-2 bg-dark-700/30">
            <div className="flex items-center justify-between gap-2">
              <span className="font-semibold text-gray-200">{item.stock_symbol}</span>
              <span className="text-primary font-medium">{item.confidence_score}%</span>
            </div>
            <p className="text-gray-400 mt-1 line-clamp-2">{item.trigger || item.one_line_insight || 'Signal snapshot'}</p>
            <div className="mt-1 flex items-center justify-between text-[11px] text-gray-500">
              <span>{item.suggested_action}</span>
              <span>{formatStamp(item.detected_at)}</span>
            </div>
          </div>
        ))}
      </div>
    )}
  </div>
);

const RadarRunsPanel = ({ items }) => (
  <div className="bg-dark-600/40 border border-dark-500 rounded-lg p-3">
    <div className="flex items-center gap-2 mb-2">
      <Clock3 className="w-4 h-4 text-secondary" />
      <h4 className="text-sm font-medium text-gray-200">Radar Runs</h4>
    </div>
    {items.length === 0 ? (
      <p className="text-xs text-gray-500">No radar run history yet.</p>
    ) : (
      <div className="space-y-2 max-h-48 overflow-y-auto pr-1">
        {items.slice(0, 8).map((item) => (
          <div key={item.run_id} className="text-xs border border-dark-500 rounded-md p-2 bg-dark-700/30">
            <div className="text-gray-300 font-medium">Run #{item.run_id}</div>
            <div className="mt-1 grid grid-cols-3 gap-1 text-[11px]">
              <span className="text-primary">S {item.total_signals}</span>
              <span className="text-secondary">A {item.total_alerts}</span>
              <span className="text-warning">E {item.market_event_count}</span>
            </div>
            <p className="mt-1 text-[11px] text-gray-500">{formatStamp(item.scanned_at)}</p>
          </div>
        ))}
      </div>
    )}
  </div>
);

const EventArchivePanel = ({ items }) => (
  <div className="bg-dark-600/40 border border-dark-500 rounded-lg p-3">
    <div className="flex items-center gap-2 mb-2">
      <Archive className="w-4 h-4 text-warning" />
      <h4 className="text-sm font-medium text-gray-200">Event Archive</h4>
    </div>
    {items.length === 0 ? (
      <p className="text-xs text-gray-500">No persisted market events yet.</p>
    ) : (
      <div className="space-y-2 max-h-48 overflow-y-auto pr-1">
        {items.slice(0, 8).map((item, idx) => (
          <div key={`${item.source}-${item.headline}-${idx}`} className="text-xs border border-dark-500 rounded-md p-2 bg-dark-700/30">
            <div className="flex items-center justify-between gap-2">
              <span className="text-gray-300 font-medium">{item.source}</span>
              <span className="text-[11px] text-gray-500">{item.category}</span>
            </div>
            <p className="mt-1 text-gray-400 line-clamp-2">{item.headline}</p>
            <p className="mt-1 text-[11px] text-gray-500">{formatStamp(item.published_at)}</p>
          </div>
        ))}
      </div>
    )}
  </div>
);

const HistoryPanels = ({
  signalHistory = [],
  radarHistory = [],
  eventArchive = [],
  loading = false,
  onRefresh,
}) => {
  return (
    <div className="card">
      <div className="flex items-center justify-between mb-3">
        <h3 className="font-semibold text-gray-100 flex items-center gap-2">
          <History className="w-4 h-4 text-primary" />
          Persisted History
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

      <div className="space-y-3">
        <SignalsHistoryPanel items={signalHistory} />
        <RadarRunsPanel items={radarHistory} />
        <EventArchivePanel items={eventArchive} />
      </div>
    </div>
  );
};

export default HistoryPanels;
