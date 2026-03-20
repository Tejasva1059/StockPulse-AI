/**
 * Portfolio Page - Manage portfolio and view personalized alerts
 */
import React, { useState, useEffect } from 'react';
import { Briefcase , Zap, TrendingUp, Bell } from 'lucide-react';
import PortfolioManager from '../components/PortfolioManager';
import SignalCard from '../components/SignalCard';
import DetailPanel from '../components/DetailPanel';
import Loading from '../components/Loading';
import EmptyState from '../components/EmptyState';
import { portfolioApi } from '../services/api';

const Portfolio = () => {
  const [alerts, setAlerts] = useState([]);
  const [loading, setLoading] = useState(true);
  const [selectedSignal, setSelectedSignal] = useState(null);

  useEffect(() => {
    fetchPortfolioAlerts();
  }, []);

  const fetchPortfolioAlerts = async () => {
    try {
      setLoading(true);
      const data = await portfolioApi.getPortfolioAlerts();
      setAlerts(data);
    } catch (error) {
      console.error('Failed to fetch portfolio alerts:', error);
    } finally {
      setLoading(false);
    }
  };

  const handlePortfolioUpdate = (newAlerts) => {
    if (newAlerts) {
      setAlerts(newAlerts);
    } else {
      fetchPortfolioAlerts();
    }
  };

  // Calculate stats
  const stats = {
    totalAlerts: alerts.length,
    bullish: alerts.filter((a) => a.sentiment === 'Positive').length,
    buySignals: alerts.filter((a) => a.suggested_action === 'Buy').length,
    avgConfidence:
      alerts.length > 0
        ? Math.round(
            alerts.reduce((sum, a) => sum + a.confidence_score, 0) / alerts.length
          )
        : 0,
  };

  return (
    <div className="flex h-full">
      <div className={`flex-1 overflow-y-auto transition-all ${selectedSignal ? 'xl:mr-[420px]' : ''}`}>
        {/* Header */}
        <div className="p-4 sm:p-6 border-b border-dark-600">
          <div className="flex items-center gap-3 mb-6">
            <div className="w-10 h-10 bg-secondary bg-opacity-20 rounded-lg flex items-center justify-center">
              <Briefcase className="w-6 h-6 text-secondary" />
            </div>
            <div>
              <h1 className="text-2xl font-bold text-gray-100">My Portfolio</h1>
              <p className="text-sm text-gray-500">
                Manage your watchlist and get personalized alerts
              </p>
            </div>
          </div>

          {/* Stats */}
          {alerts.length > 0 && (
            <div className="grid grid-cols-2 xl:grid-cols-4 gap-3 sm:gap-4">
              <div className="stat-card">
                <div className="flex items-center gap-2 text-gray-500 text-sm mb-1">
                  <Bell className="w-4 h-4" />
                  <span>Active Alerts</span>
                </div>
                <p className="text-2xl font-bold text-gray-100">{stats.totalAlerts}</p>
              </div>
              <div className="stat-card">
                <div className="flex items-center gap-2 text-gray-500 text-sm mb-1">
                  <TrendingUp className="w-4 h-4" />
                  <span>Bullish</span>
                </div>
                <p className="text-2xl font-bold text-primary">{stats.bullish}</p>
              </div>
              <div className="stat-card">
                <div className="flex items-center gap-2 text-gray-500 text-sm mb-1">
                  <Zap className="w-4 h-4" />
                  <span>Buy Signals</span>
                </div>
                <p className="text-2xl font-bold text-primary">{stats.buySignals}</p>
              </div>
              <div className="stat-card">
                <div className="flex items-center gap-2 text-gray-500 text-sm mb-1">
                  <span>Avg Confidence</span>
                </div>
                <p className="text-2xl font-bold text-secondary">{stats.avgConfidence}%</p>
              </div>
            </div>
          )}
        </div>

        {/* Content */}
        <div className="p-4 sm:p-6">
          <div className="grid grid-cols-12 gap-6">
            {/* Portfolio Manager */}
            <div className="col-span-12 xl:col-span-4">
              <PortfolioManager onPortfolioUpdate={handlePortfolioUpdate} />

              {/* Tips Card */}
              <div className="card mt-4">
                <h3 className="font-semibold text-gray-100 mb-3">Tips</h3>
                <ul className="space-y-2 text-sm text-gray-400">
                  <li className="flex items-start gap-2">
                    <span className="text-primary">•</span>
                    Add stocks to your portfolio to receive personalized alerts
                  </li>
                  <li className="flex items-start gap-2">
                    <span className="text-primary">•</span>
                    Portfolio alerts are highlighted with a lightning bolt icon
                  </li>
                  <li className="flex items-start gap-2">
                    <span className="text-primary">•</span>
                    Click on any signal card to see detailed analysis
                  </li>
                </ul>
              </div>
            </div>

            {/* Portfolio Alerts */}
            <div className="col-span-12 xl:col-span-8">
              <h2 className="text-lg font-semibold text-gray-100 mb-4 flex items-center gap-2">
                <Zap className="w-5 h-5 text-primary" />
                Portfolio Alerts
              </h2>

              {loading ? (
                <Loading message="Loading portfolio alerts..." />
              ) : alerts.length === 0 ? (
                <EmptyState
                  title="No portfolio alerts"
                  message="Add stocks to your portfolio to see personalized trading signals. Your alerts will appear here."
                  icon={Briefcase}
                />
              ) : (
                <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                  {alerts.map((signal) => (
                    <SignalCard
                      key={signal.id}
                      signal={{ ...signal, is_portfolio_alert: true }}
                      onClick={() => setSelectedSignal(signal)}
                      isSelected={selectedSignal?.id === signal.id}
                    />
                  ))}
                </div>
              )}
            </div>
          </div>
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

export default Portfolio;
