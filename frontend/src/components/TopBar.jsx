/**
 * TopBar Component - Market summary and search
 */
import React, { useState, useEffect } from 'react';
import { Search, RefreshCw } from 'lucide-react';
import { signalApi } from '../services/api';

const TopBar = ({ onRefresh }) => {
  const [marketData, setMarketData] = useState(null);
  const [loading, setLoading] = useState(true);
  const [searchQuery, setSearchQuery] = useState('');

  useEffect(() => {
    fetchMarketData();
    // Refresh every 30 seconds
    const interval = setInterval(fetchMarketData, 30000);
    return () => clearInterval(interval);
  }, []);

  const fetchMarketData = async () => {
    try {
      const data = await signalApi.getMarketSummary();
      setMarketData(data);
    } catch (error) {
      console.error('Failed to fetch market data:', error);
    } finally {
      setLoading(false);
    }
  };

  const formatPrice = (value) => {
    return new Intl.NumberFormat('en-IN', {
      minimumFractionDigits: 2,
      maximumFractionDigits: 2,
    }).format(value);
  };

  const formatChange = (change, percent) => {
    const sign = change >= 0 ? '+' : '';
    return `${sign}${formatPrice(change)} (${sign}${percent.toFixed(2)}%)`;
  };

  const MarketIndex = ({ name, value, change, changePercent }) => (
    <div className="flex items-center gap-3 px-3 py-2 border-r border-dark-600 last:border-r-0 min-w-max">
      <span className="text-gray-400 text-sm">{name}</span>
      <div className="flex items-center gap-2">
        <span className="font-mono font-medium">{formatPrice(value)}</span>
        <span
          className={`text-sm font-mono ${
            change >= 0 ? 'price-up' : 'price-down'
          }`}
        >
          {formatChange(change, changePercent)}
        </span>
      </div>
    </div>
  );

  return (
    <header className="bg-dark-800 border-b border-dark-600 px-3 sm:px-4 lg:px-6 py-3">
      <div className="flex items-center justify-between">
        {/* Market Summary */}
        <div className="flex items-center min-w-0 overflow-x-auto no-scrollbar">
          {loading ? (
            <div className="flex items-center gap-2">
              <div className="w-4 h-4 border-2 border-dark-400 border-t-primary rounded-full animate-spin" />
              <span className="text-gray-500 text-sm">Loading market data...</span>
            </div>
          ) : marketData ? (
            <>
              <div className="flex items-center gap-2 mr-4">
                <div
                  className={
                    marketData.market_status === 'Open'
                      ? 'market-open'
                      : 'market-closed'
                  }
                />
                <span className="text-xs text-gray-500">
                  {marketData.market_status === 'Open' ? 'Market Open' : 'Market Closed'}
                </span>
              </div>
              <div className="hidden lg:flex">
                <MarketIndex
                  name="NIFTY 50"
                  value={marketData.nifty_50}
                  change={marketData.nifty_change}
                  changePercent={marketData.nifty_change_percent}
                />
                <MarketIndex
                  name="BANK NIFTY"
                  value={marketData.bank_nifty}
                  change={marketData.bank_nifty_change}
                  changePercent={marketData.bank_nifty_change_percent}
                />
                <MarketIndex
                  name="SENSEX"
                  value={marketData.sensex}
                  change={marketData.sensex_change}
                  changePercent={marketData.sensex_change_percent}
                />
              </div>
              <div className="lg:hidden text-sm text-gray-400">
                NIFTY <span className={marketData.nifty_change >= 0 ? 'text-primary' : 'text-danger'}>
                  {marketData.nifty_change >= 0 ? '+' : ''}{marketData.nifty_change_percent.toFixed(2)}%
                </span>
              </div>
            </>
          ) : (
            <span className="text-gray-500">Market data unavailable</span>
          )}
        </div>

        {/* Search and Actions */}
        <div className="flex items-center gap-2 sm:gap-4">
          {/* Search */}
          <div className="relative hidden md:block">
            <Search className="w-4 h-4 text-gray-500 absolute left-3 top-1/2 transform -translate-y-1/2" />
            <input
              type="text"
              placeholder="Search stocks..."
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              className="input pl-10 w-64 text-sm"
            />
          </div>

          {/* Refresh */}
          <button
            onClick={() => {
              fetchMarketData();
              onRefresh?.();
            }}
            className="p-2 hover:bg-dark-600 rounded-lg transition-colors"
            title="Refresh data"
          >
            <RefreshCw className="w-5 h-5 text-gray-400" />
          </button>
        </div>
      </div>
    </header>
  );
};

export default TopBar;
