/**
 * MarketSummary Component - Compact market overview widget
 */
import React from 'react';
import { TrendingUp, TrendingDown , Activity } from 'lucide-react';

const MarketSummary = ({ data }) => {
  if (!data) {
    return (
      <div className="card animate-pulse">
        <div className="h-20 bg-dark-600 rounded" />
      </div>
    );
  }

  const indices = [
    {
      name: 'NIFTY 50',
      value: data.nifty_50,
      change: data.nifty_change,
      changePercent: data.nifty_change_percent,
    },
    {
      name: 'BANK NIFTY',
      value: data.bank_nifty,
      change: data.bank_nifty_change,
      changePercent: data.bank_nifty_change_percent,
    },
    {
      name: 'SENSEX',
      value: data.sensex,
      change: data.sensex_change,
      changePercent: data.sensex_change_percent,
    },
  ];

  const formatValue = (value) => {
    return new Intl.NumberFormat('en-IN', {
      minimumFractionDigits: 2,
      maximumFractionDigits: 2,
    }).format(value);
  };

  return (
    <div className="card">
      <div className="flex items-center gap-2 mb-4">
        <Activity className="w-5 h-5 text-primary" />
        <h3 className="font-semibold text-gray-100">Market Overview</h3>
        <div className="flex items-center gap-1 ml-auto">
          <div
            className={
              data.market_status === 'Open' ? 'market-open' : 'market-closed'
            }
          />
          <span className="text-xs text-gray-500">{data.market_status}</span>
        </div>
      </div>

      <div className="space-y-3">
        {indices.map((index) => (
          <div key={index.name} className="flex items-center justify-between">
            <span className="text-sm text-gray-400">{index.name}</span>
            <div className="flex items-center gap-3">
              <span className="font-mono text-gray-200">
                {formatValue(index.value)}
              </span>
              <span
                className={`flex items-center gap-1 text-sm font-mono ${
                  index.change >= 0 ? 'price-up' : 'price-down'
                }`}
              >
                {index.change >= 0 ? (
                  <TrendingUp className="w-3 h-3" />
                ) : (
                  <TrendingDown className="w-3 h-3" />
                )}
                {index.change >= 0 ? '+' : ''}
                {index.changePercent.toFixed(2)}%
              </span>
            </div>
          </div>
        ))}
      </div>
    </div>
  );
};

export default MarketSummary;
