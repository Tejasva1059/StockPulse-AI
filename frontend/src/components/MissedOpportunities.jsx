import React from 'react';
import { Clock3, ArrowUpRight } from 'lucide-react';

const MissedOpportunities = ({ items = [] }) => {
  if (!items.length) return null;

  return (
    <div className="card">
      <h3 className="font-semibold text-gray-100 mb-3 flex items-center gap-2">
        <Clock3 className="w-4 h-4 text-warning" />
        Missed Opportunities
      </h3>
      <div className="space-y-2">
        {items.map((item, idx) => (
          <div key={`${item.stock_symbol}-${idx}`} className="bg-dark-500 border border-dark-400 rounded-lg p-2.5">
            <div className="flex items-center justify-between">
              <p className="text-sm text-gray-200 font-medium">{item.stock_name}</p>
              <span className="text-xs text-primary font-semibold flex items-center gap-1">
                +{item.outcome_percent}%
                <ArrowUpRight className="w-3 h-3" />
              </span>
            </div>
            <p className="text-[11px] text-gray-500 mt-1">{item.signal_date} · {item.signal_type}</p>
            <p className="text-xs text-gray-400 mt-1">{item.summary}</p>
          </div>
        ))}
      </div>
    </div>
  );
};

export default MissedOpportunities;
