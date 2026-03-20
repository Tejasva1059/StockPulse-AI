/**
 * PortfolioManager Component - Add/remove stocks from portfolio
 */
import React, { useState, useEffect } from 'react';
import {
  Plus,
  X,
  Briefcase,
  Loader2,
  AlertCircle,
  Check,
} from 'lucide-react';
import { portfolioApi } from '../services/api';

const POPULAR_STOCKS = [
  { symbol: 'TCS', name: 'TCS' },
  { symbol: 'RELIANCE', name: 'Reliance' },
  { symbol: 'HDFCBANK', name: 'HDFC Bank' },
  { symbol: 'INFY', name: 'Infosys' },
  { symbol: 'ICICIBANK', name: 'ICICI Bank' },
  { symbol: 'HINDUNILVR', name: 'HUL' },
  { symbol: 'SBIN', name: 'SBI' },
  { symbol: 'BHARTIARTL', name: 'Airtel' },
  { symbol: 'WIPRO', name: 'Wipro' },
  { symbol: 'LT', name: 'L&T' },
];

const PortfolioManager = ({ onPortfolioUpdate }) => {
  const [stocks, setStocks] = useState([]);
  const [inputValue, setInputValue] = useState('');
  const [loading, setLoading] = useState(false);
  const [saving, setSaving] = useState(false);
  const [error, setError] = useState(null);
  const [success, setSuccess] = useState(false);

  useEffect(() => {
    fetchPortfolio();
  }, []);

  const fetchPortfolio = async () => {
    try {
      setLoading(true);
      const data = await portfolioApi.getPortfolio();
      // Clean up symbols (remove .NS suffix for display)
      const cleanedStocks = data.map((s) => s.replace('.NS', '').replace('.BO', ''));
      setStocks(cleanedStocks);
    } catch (error) {
      console.error('Failed to fetch portfolio:', error);
    } finally {
      setLoading(false);
    }
  };

  const addStock = (symbol) => {
    const cleanSymbol = symbol.toUpperCase().trim();
    if (cleanSymbol && !stocks.includes(cleanSymbol)) {
      setStocks([...stocks, cleanSymbol]);
      setInputValue('');
      setError(null);
    }
  };

  const removeStock = (symbol) => {
    setStocks(stocks.filter((s) => s !== symbol));
  };

  const handleInputKeyPress = (e) => {
    if (e.key === 'Enter') {
      addStock(inputValue);
    }
  };

  const savePortfolio = async () => {
    try {
      setSaving(true);
      setError(null);
      const result = await portfolioApi.setPortfolio(stocks);
      setSuccess(true);
      setTimeout(() => setSuccess(false), 3000);
      onPortfolioUpdate?.(result.alerts);
    } catch (error) {
      console.error('Failed to save portfolio:', error);
      setError('Failed to save portfolio. Please try again.');
    } finally {
      setSaving(false);
    }
  };

  const clearPortfolio = async () => {
    try {
      setSaving(true);
      await portfolioApi.clearPortfolio();
      setStocks([]);
      onPortfolioUpdate?.([]);
    } catch (error) {
      console.error('Failed to clear portfolio:', error);
    } finally {
      setSaving(false);
    }
  };

  if (loading) {
    return (
      <div className="card flex items-center justify-center py-8">
        <Loader2 className="w-6 h-6 text-gray-500 animate-spin" />
      </div>
    );
  }

  return (
    <div className="card">
      <div className="flex items-center gap-2 mb-4">
        <Briefcase className="w-5 h-5 text-primary" />
        <h3 className="font-semibold text-gray-100">Your Portfolio</h3>
      </div>

      {/* Input */}
      <div className="flex gap-2 mb-4">
        <input
          type="text"
          placeholder="Add stock symbol (e.g., TCS)"
          value={inputValue}
          onChange={(e) => setInputValue(e.target.value)}
          onKeyPress={handleInputKeyPress}
          className="input flex-1"
        />
        <button
          onClick={() => addStock(inputValue)}
          disabled={!inputValue.trim()}
          className="btn-primary flex items-center gap-1"
        >
          <Plus className="w-4 h-4" />
          Add
        </button>
      </div>

      {/* Quick Add */}
      <div className="mb-4">
        <p className="text-xs text-gray-500 mb-2">Quick add:</p>
        <div className="flex flex-wrap gap-1">
          {POPULAR_STOCKS.filter((s) => !stocks.includes(s.symbol)).map((stock) => (
            <button
              key={stock.symbol}
              onClick={() => addStock(stock.symbol)}
              className="text-xs px-2 py-1 bg-dark-500 hover:bg-dark-400 text-gray-300 rounded transition-colors"
            >
              {stock.name}
            </button>
          ))}
        </div>
      </div>

      {/* Current Portfolio */}
      {stocks.length > 0 ? (
        <div className="mb-4">
          <p className="text-sm text-gray-400 mb-2">
            {stocks.length} stock{stocks.length !== 1 ? 's' : ''} in portfolio:
          </p>
          <div className="flex flex-wrap gap-2">
            {stocks.map((symbol) => (
              <span
                key={symbol}
                className="inline-flex items-center gap-1 bg-dark-500 text-gray-200 px-3 py-1.5 rounded-lg text-sm"
              >
                {symbol}
                <button
                  onClick={() => removeStock(symbol)}
                  className="ml-1 hover:text-danger transition-colors"
                >
                  <X className="w-3 h-3" />
                </button>
              </span>
            ))}
          </div>
        </div>
      ) : (
        <p className="text-sm text-gray-500 mb-4">
          No stocks in portfolio. Add stocks to receive personalized alerts.
        </p>
      )}

      {/* Error/Success Messages */}
      {error && (
        <div className="flex items-center gap-2 text-danger text-sm mb-4">
          <AlertCircle className="w-4 h-4" />
          {error}
        </div>
      )}
      {success && (
        <div className="flex items-center gap-2 text-primary text-sm mb-4">
          <Check className="w-4 h-4" />
          Portfolio saved successfully!
        </div>
      )}

      {/* Actions */}
      <div className="flex gap-2">
        <button
          onClick={savePortfolio}
          disabled={saving || stocks.length === 0}
          className="btn-primary flex-1 flex items-center justify-center gap-2"
        >
          {saving ? <Loader2 className="w-4 h-4 animate-spin" /> : null}
          Save Portfolio
        </button>
        {stocks.length > 0 && (
          <button
            onClick={clearPortfolio}
            disabled={saving}
            className="btn-secondary"
          >
            Clear
          </button>
        )}
      </div>
    </div>
  );
};

export default PortfolioManager;
