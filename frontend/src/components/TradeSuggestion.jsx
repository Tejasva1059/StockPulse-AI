/**
 * Trade Suggestion Component - Entry, Stop Loss, Target display
 */
import React from 'react';
import { Target, Shield, TrendingUp, Clock, Wallet } from 'lucide-react';

const TradeSuggestion = ({ suggestion, currentPrice }) => {
  if (!suggestion) return null;

  const formatPrice = (price) => `₹${price.toLocaleString('en-IN')}`;

  const calculatePercentage = (target, entry) => {
    const pct = ((target - entry) / entry) * 100;
    return pct.toFixed(1);
  };

  return (
    <div className="bg-dark-600 rounded-lg p-4">
      <div className="flex items-center gap-2 mb-4">
        <Target className="w-4 h-4 text-primary" />
        <h3 className="text-sm font-medium text-gray-400">Trade Suggestion</h3>
      </div>

      {/* Entry Price */}
      <div className="bg-dark-500 rounded-lg p-3 mb-3">
        <div className="flex items-center justify-between">
          <div className="flex items-center gap-2">
            <div className="w-8 h-8 bg-secondary/20 rounded-lg flex items-center justify-center">
              <TrendingUp className="w-4 h-4 text-secondary" />
            </div>
            <div>
              <p className="text-xs text-gray-500">Entry Price</p>
              <p className="text-lg font-semibold text-gray-100">
                {formatPrice(suggestion.entry_price)}
              </p>
            </div>
          </div>
          <span className="text-xs text-gray-500">Current</span>
        </div>
      </div>

      {/* Stop Loss & Targets */}
      <div className="grid grid-cols-3 gap-2 mb-4">
        {/* Stop Loss */}
        <div className="bg-danger/10 border border-danger/30 rounded-lg p-2 text-center">
          <Shield className="w-4 h-4 text-danger mx-auto mb-1" />
          <p className="text-xs text-danger mb-1">Stop Loss</p>
          <p className="text-sm font-semibold text-danger">
            {formatPrice(suggestion.stop_loss)}
          </p>
          <p className="text-xs text-danger/70">
            {calculatePercentage(suggestion.stop_loss, suggestion.entry_price)}%
          </p>
        </div>

        {/* Target 1 */}
        <div className="bg-primary/10 border border-primary/30 rounded-lg p-2 text-center">
          <Target className="w-4 h-4 text-primary mx-auto mb-1" />
          <p className="text-xs text-primary mb-1">Target 1</p>
          <p className="text-sm font-semibold text-primary">
            {formatPrice(suggestion.target_1)}
          </p>
          <p className="text-xs text-primary/70">
            +{calculatePercentage(suggestion.target_1, suggestion.entry_price)}%
          </p>
        </div>

        {/* Target 2 */}
        <div className="bg-primary/10 border border-primary/30 rounded-lg p-2 text-center">
          <Target className="w-4 h-4 text-primary mx-auto mb-1" />
          <p className="text-xs text-primary mb-1">Target 2</p>
          <p className="text-sm font-semibold text-primary">
            {formatPrice(suggestion.target_2)}
          </p>
          <p className="text-xs text-primary/70">
            +{calculatePercentage(suggestion.target_2, suggestion.entry_price)}%
          </p>
        </div>
      </div>

      {/* Additional Info */}
      <div className="grid grid-cols-2 gap-3">
        <div className="flex items-center gap-2 text-sm">
          <div className="w-6 h-6 bg-dark-400 rounded flex items-center justify-center">
            <Target className="w-3 h-3 text-gray-500" />
          </div>
          <div>
            <p className="text-xs text-gray-500">Risk:Reward</p>
            <p className="text-gray-300 font-medium">{suggestion.risk_reward_ratio}</p>
          </div>
        </div>

        <div className="flex items-center gap-2 text-sm">
          <div className="w-6 h-6 bg-dark-400 rounded flex items-center justify-center">
            <Clock className="w-3 h-3 text-gray-500" />
          </div>
          <div>
            <p className="text-xs text-gray-500">Time Horizon</p>
            <p className="text-gray-300 font-medium">{suggestion.time_horizon}</p>
          </div>
        </div>

        <div className="col-span-2 flex items-center gap-2 text-sm bg-dark-500 rounded-lg p-2">
          <Wallet className="w-4 h-4 text-warning" />
          <div>
            <p className="text-xs text-gray-500">Position Size</p>
            <p className="text-warning font-medium">{suggestion.position_size_hint}</p>
          </div>
        </div>
      </div>

      {/* Disclaimer */}
      <p className="text-xs text-gray-600 mt-3 italic">
        * This is not financial advice. Always do your own research.
      </p>
    </div>
  );
};

export default TradeSuggestion;
