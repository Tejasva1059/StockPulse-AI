/**
 * What-If Simulator Component - Investment outcome simulation
 */
import React, { useState } from 'react';
import {
  Calculator,
  TrendingUp,
  TrendingDown,
  Calendar,
  IndianRupee,
  BarChart3,
  Loader2,
  Sparkles,
} from 'lucide-react';
import { signalApi } from '../services/api';

const WhatIfSimulator = ({ stockSymbol, stockName, onClose }) => {
  const [amount, setAmount] = useState(10000);
  const [result, setResult] = useState(null);
  const [isLoading, setIsLoading] = useState(false);
  const [error, setError] = useState(null);

  const presetAmounts = [5000, 10000, 25000, 50000, 100000];

  const handleSimulate = async () => {
    setIsLoading(true);
    setError(null);

    try {
      const simResult = await signalApi.simulateInvestment(stockSymbol, amount);
      setResult(simResult);
    } catch (err) {
      console.error('Simulation failed:', err);
      setError('Failed to run simulation. Please try again.');
    } finally {
      setIsLoading(false);
    }
  };

  const formatCurrency = (value) => {
    return new Intl.NumberFormat('en-IN', {
      style: 'currency',
      currency: 'INR',
      maximumFractionDigits: 0,
    }).format(value);
  };

  return (
    <div className="bg-dark-600 rounded-lg p-4">
      <div className="flex items-center justify-between mb-4">
        <div className="flex items-center gap-2">
          <Calculator className="w-5 h-5 text-primary" />
          <h3 className="text-sm font-medium text-gray-300">What-If Simulator</h3>
        </div>
        {onClose && (
          <button onClick={onClose} className="text-gray-500 hover:text-gray-300">
            ×
          </button>
        )}
      </div>

      {/* Input Section */}
      <div className="mb-4">
        <label className="block text-xs text-gray-500 mb-2">
          If you invested in {stockName || stockSymbol}:
        </label>

        <div className="relative">
          <IndianRupee className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-gray-500" />
          <input
            type="number"
            value={amount}
            onChange={(e) => setAmount(Number(e.target.value))}
            className="w-full bg-dark-500 border border-dark-400 rounded-lg py-3 pl-10 pr-4 text-gray-100 focus:outline-none focus:border-primary transition-colors"
            placeholder="Enter amount"
          />
        </div>

        {/* Preset Amounts */}
        <div className="flex flex-wrap gap-2 mt-3">
          {presetAmounts.map((preset) => (
            <button
              key={preset}
              onClick={() => setAmount(preset)}
              className={`px-3 py-1 rounded-lg text-xs transition-colors ${
                amount === preset
                  ? 'bg-primary text-dark-900'
                  : 'bg-dark-500 text-gray-400 hover:bg-dark-400'
              }`}
            >
              {formatCurrency(preset)}
            </button>
          ))}
        </div>
      </div>

      {/* Simulate Button */}
      <button
        onClick={handleSimulate}
        disabled={isLoading || !amount}
        className="w-full bg-primary text-dark-900 py-3 rounded-lg font-medium flex items-center justify-center gap-2 hover:bg-primary/90 transition-colors disabled:opacity-50 disabled:cursor-not-allowed"
      >
        {isLoading ? (
          <>
            <Loader2 className="w-4 h-4 animate-spin" />
            Simulating...
          </>
        ) : (
          <>
            <Sparkles className="w-4 h-4" />
            Simulate Investment
          </>
        )}
      </button>

      {/* Error */}
      {error && (
        <div className="mt-3 p-3 bg-danger/20 border border-danger/30 rounded-lg text-danger text-sm">
          {error}
        </div>
      )}

      {/* Results */}
      {result && (
        <div className="mt-4 space-y-3 animate-fade-in">
          <div className="bg-dark-500 rounded-lg p-4">
            {/* Main Result */}
            <div className="text-center mb-4">
              <p className="text-xs text-gray-500 mb-1">Your investment would be worth</p>
              <p
                className={`text-3xl font-bold ${
                  result.profit_loss >= 0 ? 'text-primary' : 'text-danger'
                }`}
              >
                {formatCurrency(result.current_value)}
              </p>
              <div className="flex items-center justify-center gap-2 mt-1">
                {result.profit_loss >= 0 ? (
                  <TrendingUp className="w-4 h-4 text-primary" />
                ) : (
                  <TrendingDown className="w-4 h-4 text-danger" />
                )}
                <span
                  className={`text-sm font-medium ${
                    result.profit_loss >= 0 ? 'text-primary' : 'text-danger'
                  }`}
                >
                  {result.profit_loss >= 0 ? '+' : ''}
                  {formatCurrency(result.profit_loss)} ({result.profit_loss_percent.toFixed(1)}%)
                </span>
              </div>
            </div>

            {/* Details Grid */}
            <div className="grid grid-cols-2 gap-3 text-sm">
              <div className="bg-dark-600 rounded-lg p-2">
                <p className="text-xs text-gray-500">Entry Price</p>
                <p className="text-gray-300 font-medium">₹{result.entry_price}</p>
              </div>
              <div className="bg-dark-600 rounded-lg p-2">
                <p className="text-xs text-gray-500">Current Price</p>
                <p className="text-gray-300 font-medium">₹{result.current_price}</p>
              </div>
              <div className="bg-dark-600 rounded-lg p-2">
                <p className="text-xs text-gray-500">Entry Date</p>
                <p className="text-gray-300 font-medium">{result.entry_date}</p>
              </div>
              <div className="bg-dark-600 rounded-lg p-2">
                <p className="text-xs text-gray-500">Holding Period</p>
                <p className="text-gray-300 font-medium">{result.holding_period_days} days</p>
              </div>
            </div>

            {/* Comparison */}
            <div className="mt-3 pt-3 border-t border-dark-400">
              <div className="flex items-center justify-between text-sm">
                <span className="text-gray-500">Annualized Return</span>
                <span
                  className={`font-medium ${
                    result.annualized_return >= 0 ? 'text-primary' : 'text-danger'
                  }`}
                >
                  {result.annualized_return >= 0 ? '+' : ''}
                  {result.annualized_return.toFixed(1)}%
                </span>
              </div>
              <div className="flex items-center justify-between text-sm mt-1">
                <span className="text-gray-500">vs NIFTY 50</span>
                <span
                  className={`font-medium ${
                    result.comparison_nifty >= 0 ? 'text-secondary' : 'text-warning'
                  }`}
                >
                  NIFTY: {result.comparison_nifty >= 0 ? '+' : ''}
                  {result.comparison_nifty.toFixed(1)}%
                </span>
              </div>
            </div>
          </div>

          {/* Verdict */}
          <div className="bg-dark-500 rounded-lg p-3">
            <div className="flex items-start gap-2">
              <BarChart3 className="w-4 h-4 text-primary mt-0.5" />
              <p className="text-sm text-gray-300">{result.verdict}</p>
            </div>
          </div>
        </div>
      )}
    </div>
  );
};

export default WhatIfSimulator;
