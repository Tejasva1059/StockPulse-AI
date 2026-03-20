/**
 * Alerts Page - View and manage alerts
 */
import React, { useState, useEffect } from 'react';
import { Bell, Filter, AlertTriangle, TrendingUp, Shield} from 'lucide-react';
import SignalCard from '../components/SignalCard';
import DetailPanel from '../components/DetailPanel';
import Loading from '../components/Loading';
import EmptyState from '../components/EmptyState';
import { signalApi } from '../services/api';

const Alerts = () => {
  const [signals, setSignals] = useState([]);
  const [loading, setLoading] = useState(true);
  const [selectedSignal, setSelectedSignal] = useState(null);
  const [sortBy, setSortBy] = useState('confidence'); // confidence, risk, recent
  const [riskFilter, setRiskFilter] = useState('all'); // all, low, medium, high

  useEffect(() => {
    fetchSignals();
  }, []);

  const fetchSignals = async () => {
    try {
      setLoading(true);
      const data = await signalApi.getSignals(20);
      setSignals(data);
    } catch (error) {
      console.error('Failed to fetch signals:', error);
    } finally {
      setLoading(false);
    }
  };

  // Sort and filter signals
  const processedSignals = () => {
    let result = [...signals];

    // Filter by risk
    if (riskFilter !== 'all') {
      result = result.filter(
        (s) => s.risk_level.toLowerCase() === riskFilter
      );
    }

    // Sort
    switch (sortBy) {
      case 'confidence':
        result.sort((a, b) => b.confidence_score - a.confidence_score);
        break;
      case 'risk':
        const riskOrder = { Low: 0, Medium: 1, High: 2 };
        result.sort((a, b) => riskOrder[a.risk_level] - riskOrder[b.risk_level]);
        break;
      case 'recent':
        result.sort(
          (a, b) => new Date(b.timestamp).getTime() - new Date(a.timestamp).getTime()
        );
        break;
      default:
        break;
    }

    return result;
  };

  const getRiskCount = (level) => {
    return signals.filter(
      (s) => s.risk_level.toLowerCase() === level.toLowerCase()
    ).length;
  };

  return (
    <div className="flex h-full">
      <div className={`flex-1 overflow-y-auto transition-all ${selectedSignal ? 'xl:mr-[420px]' : ''}`}>
        {/* Header */}
        <div className="p-4 sm:p-6 border-b border-dark-600">
          <div className="flex items-center gap-3 mb-6">
            <div className="w-10 h-10 bg-warning bg-opacity-20 rounded-lg flex items-center justify-center">
              <Bell className="w-6 h-6 text-warning" />
            </div>
            <div>
              <h1 className="text-2xl font-bold text-gray-100">Signal Alerts</h1>
              <p className="text-sm text-gray-500">
                View and filter all detected opportunities
              </p>
            </div>
          </div>

          {/* Risk Summary */}
          <div className="grid grid-cols-1 sm:grid-cols-3 gap-3 sm:gap-4 mb-6">
            <button
              onClick={() => setRiskFilter(riskFilter === 'low' ? 'all' : 'low')}
              className={`stat-card hover:border-primary transition-colors ${
                riskFilter === 'low' ? 'border-primary' : ''
              }`}
            >
              <div className="flex items-center justify-between">
                <div>
                  <p className="text-sm text-gray-500">Low Risk</p>
                  <p className="text-2xl font-bold text-primary">{getRiskCount('low')}</p>
                </div>
                <Shield className="w-8 h-8 text-primary opacity-50" />
              </div>
            </button>
            <button
              onClick={() => setRiskFilter(riskFilter === 'medium' ? 'all' : 'medium')}
              className={`stat-card hover:border-warning transition-colors ${
                riskFilter === 'medium' ? 'border-warning' : ''
              }`}
            >
              <div className="flex items-center justify-between">
                <div>
                  <p className="text-sm text-gray-500">Medium Risk</p>
                  <p className="text-2xl font-bold text-warning">{getRiskCount('medium')}</p>
                </div>
                <AlertTriangle className="w-8 h-8 text-warning opacity-50" />
              </div>
            </button>
            <button
              onClick={() => setRiskFilter(riskFilter === 'high' ? 'all' : 'high')}
              className={`stat-card hover:border-danger transition-colors ${
                riskFilter === 'high' ? 'border-danger' : ''
              }`}
            >
              <div className="flex items-center justify-between">
                <div>
                  <p className="text-sm text-gray-500">High Risk</p>
                  <p className="text-2xl font-bold text-danger">{getRiskCount('high')}</p>
                </div>
                <TrendingUp className="w-8 h-8 text-danger opacity-50" />
              </div>
            </button>
          </div>

          {/* Sort Options */}
          <div className="flex items-center justify-between">
            <div className="flex items-center gap-2">
              <Filter className="w-4 h-4 text-gray-500" />
              <span className="text-sm text-gray-500">Sort by:</span>
              {[
                { id: 'confidence', label: 'Confidence' },
                { id: 'risk', label: 'Risk Level' },
                { id: 'recent', label: 'Most Recent' },
              ].map((option) => (
                <button
                  key={option.id}
                  onClick={() => setSortBy(option.id)}
                  className={`px-3 py-1 text-sm rounded-lg transition-colors ${
                    sortBy === option.id
                      ? 'bg-dark-500 text-gray-100'
                      : 'text-gray-500 hover:text-gray-300'
                  }`}
                >
                  {option.label}
                </button>
              ))}
            </div>
            <span className="text-sm text-gray-500">
              Showing {processedSignals().length} of {signals.length} signals
            </span>
          </div>
        </div>

        {/* Signals List */}
        <div className="p-4 sm:p-6">
          {loading ? (
            <Loading message="Loading alerts..." />
          ) : processedSignals().length === 0 ? (
            <EmptyState
              title="No alerts found"
              message={
                riskFilter !== 'all'
                  ? 'No signals match your current filter.'
                  : 'No active alerts at the moment.'
              }
              icon={Bell}
            />
          ) : (
            <div className="grid grid-cols-1 md:grid-cols-2 xl:grid-cols-3 gap-4">
              {processedSignals().map((signal) => (
                <SignalCard
                  key={signal.id}
                  signal={signal}
                  onClick={() => setSelectedSignal(signal)}
                  isSelected={selectedSignal?.id === signal.id}
                />
              ))}
            </div>
          )}
        </div>
      </div>

      {/* Detail Panel */}
      {selectedSignal && (
        <div className="fixed right-0 top-0 h-screen w-full sm:w-auto">
          <DetailPanel
            signal={selectedSignal}
            onClose={() => setSelectedSignal(null)}
          />
        </div>
      )}
    </div>
  );
};

export default Alerts;
