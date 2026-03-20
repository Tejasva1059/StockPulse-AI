/**
 * Signal Breakdown Component - Shows how confidence is calculated
 */
import React from 'react';
import { TrendingUp, TrendingDown, Info } from 'lucide-react';

const SignalBreakdown = ({ breakdown }) => {
  if (!breakdown || breakdown.length === 0) return null;

  const signedContribution = (item) => (item.is_positive ? item.contribution : -item.contribution);
  const totalContribution = breakdown.reduce((sum, item) => sum + signedContribution(item), 0);
  const maxContribution = Math.max(...breakdown.map((item) => item.contribution), 1);

  return (
    <div className="bg-dark-600 rounded-lg p-4">
      <div className="flex items-center gap-2 mb-4">
        <Info className="w-4 h-4 text-gray-500" />
        <h3 className="text-sm font-medium text-gray-400">Confidence Breakdown</h3>
      </div>

      <div className="space-y-3">
        {breakdown.map((item, idx) => (
          <div key={idx} className="group">
            <div className="flex items-center justify-between mb-1">
              <div className="flex items-center gap-2">
                {item.is_positive ? (
                  <TrendingUp className="w-4 h-4 text-primary" />
                ) : (
                  <TrendingDown className="w-4 h-4 text-danger" />
                )}
                <span className="text-sm text-gray-300">{item.factor}</span>
              </div>
              <span
                className={`text-sm font-semibold ${
                  item.is_positive ? 'text-primary' : 'text-danger'
                }`}
              >
                {item.is_positive ? '+' : '-'}{item.contribution}%
              </span>
            </div>

            {/* Progress Bar */}
            <div className="h-2 bg-dark-400 rounded-full overflow-hidden">
              <div
                className={`h-full transition-all duration-500 ${
                  item.is_positive ? 'bg-primary' : 'bg-danger'
                }`}
                style={{ width: `${(item.contribution / maxContribution) * 100}%` }}
              />
            </div>

            {/* Description on hover */}
            <p className="text-xs text-gray-500 mt-1 opacity-0 group-hover:opacity-100 transition-opacity">
              {item.description}
            </p>
          </div>
        ))}
      </div>

      {/* Total */}
      <div className="mt-4 pt-3 border-t border-dark-500">
        <div className="flex items-center justify-between">
          <span className="text-sm text-gray-400">Total Contribution</span>
          <span className={`text-lg font-bold ${totalContribution >= 0 ? 'text-primary' : 'text-danger'}`}>
            {totalContribution >= 0 ? '+' : ''}{totalContribution}%
          </span>
        </div>
      </div>
    </div>
  );
};

export default SignalBreakdown;
