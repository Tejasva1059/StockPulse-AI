/**
 * Conviction Score Component - Visual multi-factor score display
 */
import React from 'react';
import { TrendingUp, BarChart2, MessageSquare, Users } from 'lucide-react';

const ConvictionScore = ({ score }) => {
  if (!score) return null;

  const getScoreColor = (value) => {
    if (value >= 7) return 'text-primary';
    if (value >= 5) return 'text-warning';
    return 'text-danger';
  };

  const getProgressColor = (value) => {
    if (value >= 7) return 'bg-primary';
    if (value >= 5) return 'bg-warning';
    return 'bg-danger';
  };

  const factors = [
    { label: 'Technical', value: score.technical_score, icon: TrendingUp },
    { label: 'Fundamental', value: score.fundamental_score, icon: BarChart2 },
    { label: 'Sentiment', value: score.sentiment_score, icon: MessageSquare },
    { label: 'Insider', value: score.insider_score, icon: Users },
  ];

  return (
    <div className="bg-dark-600 rounded-lg p-4">
      <div className="flex items-center justify-between mb-4">
        <h3 className="text-sm font-medium text-gray-400">Conviction Score</h3>
        <div className="flex items-center gap-2">
          <span className={`text-3xl font-bold ${getScoreColor(score.overall_score)}`}>
            {score.overall_score}
          </span>
          <span className="text-gray-500 text-sm">/10</span>
        </div>
      </div>

      {/* Overall Score Bar */}
      <div className="mb-4">
        <div className="h-3 bg-dark-400 rounded-full overflow-hidden">
          <div
            className={`h-full ${getProgressColor(score.overall_score)} transition-all duration-500 rounded-full`}
            style={{ width: `${score.overall_score * 10}%` }}
          />
        </div>
      </div>

      {/* Factor Breakdown */}
      <div className="grid grid-cols-2 gap-3">
        {factors.map((factor) => (
          <div key={factor.label} className="bg-dark-500 rounded-lg p-3">
            <div className="flex items-center gap-2 mb-2">
              <factor.icon className="w-4 h-4 text-gray-500" />
              <span className="text-xs text-gray-500">{factor.label}</span>
            </div>
            <div className="flex items-center gap-2">
              <span className={`text-lg font-semibold ${getScoreColor(factor.value)}`}>
                {factor.value}
              </span>
              <div className="flex-1 h-1.5 bg-dark-400 rounded-full overflow-hidden">
                <div
                  className={`h-full ${getProgressColor(factor.value)} transition-all duration-300`}
                  style={{ width: `${factor.value * 10}%` }}
                />
              </div>
            </div>
          </div>
        ))}
      </div>

      {/* Key Factors */}
      {score.factors && score.factors.length > 0 && (
        <div className="mt-4 pt-3 border-t border-dark-500">
          <p className="text-xs text-gray-500 mb-2">Key Factors:</p>
          <div className="flex flex-wrap gap-1">
            {score.factors.map((factor, idx) => (
              <span
                key={idx}
                className="px-2 py-0.5 bg-dark-500 text-gray-400 text-xs rounded"
              >
                {factor}
              </span>
            ))}
          </div>
        </div>
      )}
    </div>
  );
};

export default ConvictionScore;
