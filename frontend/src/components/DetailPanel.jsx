/**
 * DetailPanel Component - Enhanced Detailed view of a signal
 */
import React, { useState, useEffect } from 'react';
import {
  X,
  TrendingUp,
  TrendingDown,
  Target,
  Shield,
  Calendar,
  BarChart3,
  Info,
  HelpCircle,
  Loader2,
  Sparkles,
  AlertTriangle,
} from 'lucide-react';
import StockChart from './StockChart';
import ConvictionScore from './ConvictionScore';
import SignalBreakdown from './SignalBreakdown';
import Timeline from './Timeline';
import TradeSuggestion from './TradeSuggestion';
import SourceTags from './SourceTags';
import WhatIfSimulator from './WhatIfSimulator';
import { stockApi, signalApi } from '../services/api';

const DetailPanel = ({ signal, onClose, analysisMode = 'beginner' }) => {
  const [stockData, setStockData] = useState(null);
  const [loading, setLoading] = useState(true);
  const [whyMatters, setWhyMatters] = useState(null);
  const [loadingWhy, setLoadingWhy] = useState(false);
  const [patternIntel, setPatternIntel] = useState(null);
  const [loadingPatternIntel, setLoadingPatternIntel] = useState(false);
  const [chartPeriod, setChartPeriod] = useState('1mo');
  const [activeTab, setActiveTab] = useState('overview'); // overview, analysis, trade

  useEffect(() => {
    if (signal) {
      fetchStockData();
      setWhyMatters(null);
      fetchPatternIntelligence();
    }
  }, [signal?.stock_symbol, chartPeriod]);

  const fetchStockData = async () => {
    try {
      setLoading(true);
      const data = await stockApi.getStockChart(signal.stock_symbol, chartPeriod);
      setStockData(data);
    } catch (error) {
      console.error('Failed to fetch stock data:', error);
    } finally {
      setLoading(false);
    }
  };

  const fetchWhyMatters = async () => {
    try {
      setLoadingWhy(true);
      const data = await signalApi.getWhyMatters(
        signal.id,
        signal.stock_name,
        signal.signal_types,
        signal.confidence_score,
        signal.historical_insight.success_rate
      );
      setWhyMatters(data.explanation);
    } catch (error) {
      console.error('Failed to fetch why matters:', error);
    } finally {
      setLoadingWhy(false);
    }
  };

  const fetchPatternIntelligence = async () => {
    try {
      setLoadingPatternIntel(true);
      const data = await signalApi.getPatternIntelligence(signal.stock_symbol);
      setPatternIntel(data);
    } catch (error) {
      console.error('Failed to fetch pattern intelligence:', error);
      setPatternIntel(null);
    } finally {
      setLoadingPatternIntel(false);
    }
  };

  if (!signal) return null;

  const isPositive = signal.price_change >= 0;

  const formatPrice = (value) => {
    return new Intl.NumberFormat('en-IN', {
      style: 'currency',
      currency: 'INR',
      minimumFractionDigits: 2,
    }).format(value);
  };

  const getRiskColor = (risk) => {
    switch (risk) {
      case 'Low':
        return 'text-primary';
      case 'Medium':
        return 'text-warning';
      case 'High':
        return 'text-danger';
      default:
        return 'text-gray-400';
    }
  };

  const getActionBg = (action) => {
    switch (action) {
      case 'Buy':
        return 'bg-primary';
      case 'Watch':
        return 'bg-secondary';
      case 'Hold':
        return 'bg-warning';
      case 'Avoid':
        return 'bg-danger';
      default:
        return 'bg-dark-400';
    }
  };

  const tabs = [
    { id: 'overview', label: 'Overview' },
    { id: 'analysis', label: 'Analysis' },
    { id: 'trade', label: 'Trade' },
  ];

  return (
    <div className="w-full sm:w-[450px] bg-dark-800 border-l border-dark-600 h-full overflow-y-auto animate-slide-in">
      {/* Header */}
      <div className="sticky top-0 bg-dark-800 border-b border-dark-600 p-4 z-10">
        <div className="flex items-start justify-between">
          <div>
            <div className="flex items-center gap-2">
              <h2 className="text-xl font-bold text-gray-100">{signal.stock_name}</h2>
              {signal.is_new && (
                <span className="px-2 py-0.5 bg-primary/20 text-primary text-xs rounded-full animate-pulse">
                  NEW
                </span>
              )}
            </div>
            <p className="text-sm text-gray-500">{signal.stock_symbol}</p>
          </div>
          <button
            onClick={onClose}
            className="p-2 hover:bg-dark-600 rounded-lg transition-colors"
          >
            <X className="w-5 h-5 text-gray-400" />
          </button>
        </div>

        {/* Price */}
        <div className="mt-4 flex items-end gap-3 sm:gap-4">
          <span className="text-2xl sm:text-3xl font-bold font-mono">
            {formatPrice(signal.current_price)}
          </span>
          <div
            className={`flex items-center gap-1 text-lg font-mono ${
              isPositive ? 'price-up' : 'price-down'
            }`}
          >
            {isPositive ? (
              <TrendingUp className="w-5 h-5" />
            ) : (
              <TrendingDown className="w-5 h-5" />
            )}
            {isPositive ? '+' : ''}
            {signal.price_change_percent.toFixed(2)}%
          </div>
        </div>

        {/* Action Badge */}
        <div className="mt-4 flex items-center gap-3">
          <div
            className={`${getActionBg(
              signal.suggested_action
            )} text-dark-900 px-4 py-2 rounded-lg text-center font-semibold flex-1`}
          >
            {signal.suggested_action}
          </div>
          <div className="flex items-center gap-1 text-gray-400">
            <Target className="w-4 h-4" />
            <span className="font-semibold text-primary">{signal.confidence_score}%</span>
          </div>
        </div>

        <div className="mt-2 flex items-center gap-2 text-xs">
          <span className="px-2.5 py-1 rounded-full bg-secondary/20 text-secondary border border-secondary/30">
            {signal.time_sensitivity || 'Medium-term'}
          </span>
          <span className="text-gray-500">{signal.one_line_insight}</span>
        </div>

        {/* Source Tags */}
        {signal.sources && signal.sources.length > 0 && (
          <div className="mt-3">
            <SourceTags sources={signal.sources} />
          </div>
        )}

        {/* Tab Navigation */}
        <div className="mt-4 flex gap-1 bg-dark-600 rounded-lg p-1">
          {tabs.map((tab) => (
            <button
              key={tab.id}
              onClick={() => setActiveTab(tab.id)}
              className={`flex-1 px-3 py-2 text-sm font-medium rounded-md transition-colors ${
                activeTab === tab.id
                  ? 'bg-dark-400 text-gray-100'
                  : 'text-gray-500 hover:text-gray-300'
              }`}
            >
              {tab.label}
            </button>
          ))}
        </div>
      </div>

      {/* Content */}
      <div className="p-4 space-y-4">
        {/* Overview Tab */}
        {activeTab === 'overview' && (
          <>
            {/* Chart */}
            <div className="card">
              <div className="flex items-center justify-between mb-4">
                <h3 className="font-semibold text-gray-100 flex items-center gap-2">
                  <BarChart3 className="w-4 h-4 text-gray-500" />
                  Price Chart
                </h3>
                <div className="flex gap-1">
                  {['7d', '1mo', '3mo'].map((period) => (
                    <button
                      key={period}
                      onClick={() => setChartPeriod(period)}
                      className={`px-3 py-1 text-xs rounded ${
                        chartPeriod === period
                          ? 'bg-dark-400 text-gray-100'
                          : 'text-gray-500 hover:text-gray-300'
                      }`}
                    >
                      {period}
                    </button>
                  ))}
                </div>
              </div>
              {loading ? (
                <div className="h-48 flex items-center justify-center">
                  <Loader2 className="w-6 h-6 text-gray-500 animate-spin" />
                </div>
              ) : stockData ? (
                <StockChart
                  priceHistory={stockData.data}
                  trend={stockData.trend}
                  stockName={signal.stock_name}
                />
              ) : (
                <div className="h-48 flex items-center justify-center text-gray-500">
                  Chart data unavailable
                </div>
              )}
            </div>

            {/* Conviction Score */}
            {signal.conviction_score && (
              <ConvictionScore score={signal.conviction_score} />
            )}

            {/* Signal Types */}
            <div className="card">
              <h3 className="font-semibold text-gray-100 mb-3">Active Signals</h3>
              <div className="flex flex-wrap gap-2">
                {signal.signal_types.map((type, index) => (
                  <span
                    key={index}
                    className="bg-dark-500 text-gray-200 px-3 py-1.5 rounded-lg text-sm"
                  >
                    {type}
                  </span>
                ))}
              </div>
            </div>

            {/* Metrics */}
            <div className="card">
              <h3 className="font-semibold text-gray-100 mb-3">Key Metrics</h3>
              <div className="grid grid-cols-2 gap-3">
                <div className="bg-dark-500 rounded-lg p-3">
                  <div className="flex items-center gap-2 text-gray-500 text-xs mb-1">
                    <Shield className="w-3 h-3" />
                    Risk Level
                  </div>
                  <span className={`font-semibold ${getRiskColor(signal.risk_level)}`}>
                    {signal.risk_level}
                  </span>
                </div>
                <div className="bg-dark-500 rounded-lg p-3">
                  <div className="flex items-center gap-2 text-gray-500 text-xs mb-1">
                    <Calendar className="w-3 h-3" />
                    Success Rate
                  </div>
                  <span className="font-semibold text-gray-200">
                    {signal.historical_insight.success_rate}
                  </span>
                </div>
                <div className="bg-dark-500 rounded-lg p-3">
                  <div className="flex items-center gap-2 text-gray-500 text-xs mb-1">
                    <TrendingUp className="w-3 h-3" />
                    Avg Return
                  </div>
                  <span className="font-semibold text-primary">
                    {signal.historical_insight.average_return}
                  </span>
                </div>
                <div className="bg-dark-500 rounded-lg p-3">
                  <div className="flex items-center gap-2 text-gray-500 text-xs mb-1">
                    <BarChart3 className="w-3 h-3" />
                    Sample Size
                  </div>
                  <span className="font-semibold text-gray-200">
                    {signal.historical_insight.sample_size} cases
                  </span>
                </div>
              </div>
            </div>
          </>
        )}

        {/* Analysis Tab */}
        {activeTab === 'analysis' && (
          <>
            {/* AI Verdict */}
            <div className="card">
              <h3 className="font-semibold text-gray-100 mb-3 flex items-center gap-2">
                <Sparkles className="w-4 h-4 text-primary" />
                AI Verdict
              </h3>
              <p className="text-gray-300 text-sm leading-relaxed">{signal.ai_verdict}</p>

              <div className="mt-4 pt-4 border-t border-dark-500">
                <h4 className="text-sm font-medium text-gray-400 mb-2">
                  {analysisMode === 'pro' ? 'Pro Analysis' : 'Simple Explanation'}
                </h4>
                <p className="text-gray-400 text-sm leading-relaxed">
                  {analysisMode === 'pro'
                    ? signal.ai_pro_explanation || signal.ai_explanation
                    : signal.ai_explanation}
                </p>
              </div>
            </div>

            {/* Why Not Engine */}
            {signal.why_not && signal.why_not.length > 0 && (
              <div className="card">
                <h3 className="font-semibold text-gray-100 mb-3 flex items-center gap-2">
                  <AlertTriangle className="w-4 h-4 text-warning" />
                  Why Not (Risk Intelligence)
                </h3>
                <div className="space-y-2">
                  {signal.why_not.map((item, idx) => (
                    <div key={idx} className="bg-dark-500 rounded-lg p-3 border border-dark-400">
                      <div className="flex items-center justify-between gap-2">
                        <p className="text-sm font-medium text-gray-200">{item.title}</p>
                        <span className={`text-xs px-2 py-0.5 rounded-full ${
                          item.severity === 'High'
                            ? 'bg-danger/20 text-danger'
                            : item.severity === 'Medium'
                            ? 'bg-warning/20 text-warning'
                            : 'bg-secondary/20 text-secondary'
                        }`}>
                          {item.severity}
                        </span>
                      </div>
                      <p className="text-xs text-gray-500 mt-1">{item.description}</p>
                    </div>
                  ))}
                </div>
              </div>
            )}

            {/* Signal Breakdown */}
            {signal.signal_breakdown && signal.signal_breakdown.length > 0 && (
              <SignalBreakdown breakdown={signal.signal_breakdown} />
            )}

            {/* Pattern Intelligence */}
            <div className="card">
              <h3 className="font-semibold text-gray-100 mb-3 flex items-center gap-2">
                <BarChart3 className="w-4 h-4 text-primary" />
                Chart Pattern Intelligence
              </h3>

              {loadingPatternIntel ? (
                <div className="text-sm text-gray-500 flex items-center gap-2">
                  <Loader2 className="w-4 h-4 animate-spin" />
                  Running stock-specific backtest...
                </div>
              ) : patternIntel?.patterns?.length ? (
                <>
                  <p className="text-xs text-gray-500 mb-3">{patternIntel.summary}</p>
                  <div className="space-y-2">
                    {patternIntel.patterns.slice(0, 3).map((pattern, idx) => (
                      <div key={`${pattern.pattern_name}-${idx}`} className="bg-dark-500 rounded-lg p-3 border border-dark-400">
                        <div className="flex items-center justify-between gap-2">
                          <p className="text-sm font-medium text-gray-200">{pattern.pattern_name}</p>
                          <span className="text-xs px-2 py-0.5 rounded-full bg-primary/20 text-primary">
                            {pattern.win_rate_percent}% hit rate
                          </span>
                        </div>
                        <p className="text-xs text-gray-500 mt-1">{pattern.plain_english_explanation}</p>
                        <div className="mt-2 text-xs text-gray-400 flex flex-wrap gap-3">
                          <span>Avg: {pattern.average_return_percent}%</span>
                          <span>Best: {pattern.best_return_percent}%</span>
                          <span>Worst: {pattern.worst_return_percent}%</span>
                          <span>Samples: {pattern.occurrences}</span>
                        </div>
                      </div>
                    ))}
                  </div>
                </>
              ) : (
                <p className="text-sm text-gray-500">Pattern backtest unavailable for this symbol right now.</p>
              )}
            </div>

            {/* Timeline */}
            {signal.timeline && signal.timeline.length > 0 && (
              <Timeline events={signal.timeline} />
            )}

            {/* Why This Matters */}
            <div className="card">
              <button
                onClick={fetchWhyMatters}
                disabled={loadingWhy}
                className="w-full flex items-center justify-center gap-2 btn-secondary"
              >
                {loadingWhy ? (
                  <Loader2 className="w-4 h-4 animate-spin" />
                ) : (
                  <HelpCircle className="w-4 h-4" />
                )}
                Why This Matters
              </button>
              {whyMatters && (
                <div className="mt-4 pt-4 border-t border-dark-500">
                  <p className="text-gray-300 text-sm leading-relaxed">{whyMatters}</p>
                </div>
              )}
            </div>
          </>
        )}

        {/* Trade Tab */}
        {activeTab === 'trade' && (
          <>
            {/* Trade Suggestion */}
            {signal.trade_suggestion && (
              <TradeSuggestion
                suggestion={signal.trade_suggestion}
                currentPrice={signal.current_price}
              />
            )}

            {/* Historical Range */}
            {signal.historical_insight && (
              <div className="card">
                <h3 className="font-semibold text-gray-100 mb-3">Historical Range</h3>
                <div className="grid grid-cols-2 gap-3">
                  <div className="bg-primary/10 border border-primary/30 rounded-lg p-3 text-center">
                    <p className="text-xs text-gray-500 mb-1">Best Case</p>
                    <p className="text-lg font-semibold text-primary">
                      {signal.historical_insight.best_case}
                    </p>
                  </div>
                  <div className="bg-danger/10 border border-danger/30 rounded-lg p-3 text-center">
                    <p className="text-xs text-gray-500 mb-1">Worst Case</p>
                    <p className="text-lg font-semibold text-danger">
                      {signal.historical_insight.worst_case}
                    </p>
                  </div>
                </div>
              </div>
            )}

            {/* What-If Simulator */}
            <WhatIfSimulator
              stockSymbol={signal.stock_symbol}
              stockName={signal.stock_name}
            />
          </>
        )}

        {/* Timestamp */}
        <div className="text-center text-xs text-gray-600 pt-2">
          Last updated: {new Date(signal.timestamp).toLocaleString('en-IN')}
        </div>

        <div className="text-center text-[11px] text-gray-600">
          {signal.confidence_disclaimer || 'Based on historical patterns, not guaranteed.'}
        </div>
      </div>
    </div>
  );
};

export default DetailPanel;
