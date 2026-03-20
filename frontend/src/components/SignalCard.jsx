/**
 * SignalCard Component - Enhanced with Conviction Score and Animations
 */
import React from 'react';
import {
  TrendingUp,
  TrendingDown,
  AlertTriangle,
  Zap,
  Target,
  Shield,
  Info,
  Sparkles,
} from 'lucide-react';

const SignalCard = ({ signal, onClick, isSelected }) => {
  const {
    stock_symbol,
    stock_name,
    current_price,
    price_change,
    price_change_percent,
    signal_types,
    confidence_score,
    risk_level,
    time_sensitivity,
    sentiment,
    one_line_insight,
    confidence_disclaimer,
    suggested_action,
    historical_insight,
    is_portfolio_alert,
    conviction_score,
    is_new,
  } = signal;

  const isPositive = price_change >= 0;

  const getRiskColor = (risk) => {
    switch (risk) {
      case 'Low':
        return 'badge-success';
      case 'Medium':
        return 'badge-warning';
      case 'High':
        return 'badge-danger';
      default:
        return 'badge-info';
    }
  };

  const getActionColor = (action) => {
    switch (action) {
      case 'Buy':
        return 'bg-primary text-dark-900';
      case 'Watch':
        return 'bg-secondary text-dark-900';
      case 'Hold':
        return 'bg-warning text-dark-900';
      case 'Avoid':
        return 'bg-danger text-white';
      default:
        return 'bg-dark-400 text-gray-100';
    }
  };

  const getConfidenceColor = (score) => {
    if (score >= 75) return 'text-primary';
    if (score >= 50) return 'text-warning';
    return 'text-danger';
  };

  const getConvictionBg = (score) => {
    if (score >= 7) return 'bg-primary';
    if (score >= 5) return 'bg-warning';
    return 'bg-danger';
  };

  const formatPrice = (value) => {
    return new Intl.NumberFormat('en-IN', {
      style: 'currency',
      currency: 'INR',
      minimumFractionDigits: 2,
    }).format(value);
  };

  return (
    <div
      onClick={onClick}
      className={`card hover-lift cursor-pointer relative overflow-hidden group
        ${isSelected ? 'border-primary ring-1 ring-primary/30' : ''}
        ${is_portfolio_alert ? 'ring-1 ring-warning/50' : ''}
        ${is_new ? 'signal-card-new' : ''}
      `}
    >
      {/* Hover gradient effect */}
      <div className="absolute inset-0 bg-gradient-to-r from-primary/0 via-primary/5 to-primary/0
                      translate-x-[-100%] group-hover:translate-x-[100%] transition-transform duration-700" />

      {/* New Signal Badge */}
      {is_new && (
        <div className="absolute top-2 right-2">
          <span className="flex items-center gap-1 px-2 py-0.5 bg-primary text-dark-900 text-xs font-bold rounded-full animate-pulse">
            <Sparkles className="w-3 h-3" />
            NEW
          </span>
        </div>
      )}

      {/* Portfolio Alert Badge */}
      {is_portfolio_alert && (
        <div className="flex items-center gap-1 text-warning text-xs font-medium mb-2">
          <Zap className="w-3 h-3" />
          <span>Portfolio Alert</span>
        </div>
      )}

      {/* Header */}
      <div className="flex items-start justify-between mb-3 relative">
        <div className="min-w-0 flex-1 pr-2">
          <h3 className="font-semibold text-gray-100 truncate">{stock_name}</h3>
          <p className="text-sm text-gray-500">{stock_symbol}</p>
        </div>
        <div className="text-right flex-shrink-0">
          <p className="font-mono font-semibold">{formatPrice(current_price)}</p>
          <p
            className={`text-sm font-mono flex items-center justify-end gap-1 ${
              isPositive ? 'price-up' : 'price-down'
            }`}
          >
            {isPositive ? (
              <TrendingUp className="w-3 h-3" />
            ) : (
              <TrendingDown className="w-3 h-3" />
            )}
            {isPositive ? '+' : ''}
            {price_change_percent.toFixed(2)}%
          </p>
        </div>
      </div>

      {/* One-line insight */}
      <p className="text-xs text-gray-400 mb-3 leading-relaxed bg-dark-600/60 rounded-lg px-2.5 py-2 border border-dark-500">
        {one_line_insight || 'Signal structure is developing. Monitor risk and confirmation.'}
      </p>

      {/* Conviction Score Bar */}
      {conviction_score && (
        <div className="mb-3">
          <div className="flex items-center justify-between mb-1">
            <span className="text-xs text-gray-500">Conviction</span>
            <span className={`text-xs font-bold ${
              conviction_score.overall_score >= 7 ? 'text-primary' :
              conviction_score.overall_score >= 5 ? 'text-warning' : 'text-danger'
            }`}>
              {conviction_score.overall_score}/10
            </span>
          </div>
          <div className="h-1.5 bg-dark-500 rounded-full overflow-hidden">
            <div
              className={`h-full ${getConvictionBg(conviction_score.overall_score)} rounded-full transition-all duration-500`}
              style={{ width: `${conviction_score.overall_score * 10}%` }}
            />
          </div>
        </div>
      )}

      {/* Signal Types */}
      <div className="mb-3">
        <div className="flex flex-wrap gap-1">
          {signal_types.slice(0, 3).map((type, index) => (
            <span
              key={index}
              className="px-2 py-0.5 bg-dark-500 text-gray-300 text-xs rounded-md
                         transition-colors hover:bg-dark-400"
            >
              {type}
            </span>
          ))}
          {signal_types.length > 3 && (
            <span className="px-2 py-0.5 bg-dark-500 text-gray-500 text-xs rounded-md">
              +{signal_types.length - 3}
            </span>
          )}
        </div>
      </div>

      {/* Metrics Row */}
      <div className="flex items-center justify-between mb-3">
        {/* Confidence */}
        <div className="flex items-center gap-1.5">
          <Target className="w-3.5 h-3.5 text-gray-500" />
          <span className={`text-sm font-semibold ${getConfidenceColor(confidence_score)}`}>
            {confidence_score}%
          </span>
        </div>

        {/* Risk Level */}
        <span className={`badge ${getRiskColor(risk_level)}`}>
          {risk_level}
        </span>

        {/* Time sensitivity */}
        <span className="badge badge-info">
          {time_sensitivity || 'Medium-term'}
        </span>

        {/* Sentiment */}
        <div className="flex items-center gap-1">
          {sentiment === 'Positive' ? (
            <TrendingUp className="w-3.5 h-3.5 text-primary" />
          ) : sentiment === 'Negative' ? (
            <TrendingDown className="w-3.5 h-3.5 text-danger" />
          ) : (
            <AlertTriangle className="w-3.5 h-3.5 text-warning" />
          )}
        </div>
      </div>

      {/* Action and Historical */}
      <div className="flex items-center justify-between pt-3 border-t border-dark-500">
        <span className={`px-3 py-1 rounded-lg text-xs font-bold ${getActionColor(suggested_action)}`}>
          {suggested_action}
        </span>

        <div className="flex items-center gap-1 text-xs">
          <Info className="w-3 h-3 text-gray-500" />
          <span className="text-gray-400">{historical_insight.success_rate}</span>
          <span className="text-primary font-mono font-semibold">
            {historical_insight.average_return}
          </span>
        </div>
      </div>

      <p className="text-[11px] text-gray-600 mt-2 leading-relaxed">
        {confidence_disclaimer || 'Based on historical patterns, not guaranteed.'}
      </p>
    </div>
  );
};

export default SignalCard;
