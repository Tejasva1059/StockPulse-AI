/**
 * Dashboard Page - Enhanced Opportunity Radar with Search and Live Mode
 */
import React, { useState, useEffect, useCallback, useRef } from 'react';
import { Radar, Bell, TrendingUp, Zap, Search, Sparkles } from 'lucide-react';
import SignalCard from '../components/SignalCard';
import DetailPanel from '../components/DetailPanel';
import MarketSummary from '../components/MarketSummary';
import Loading from '../components/Loading';
import EmptyState from '../components/EmptyState';
import AISearchBar from '../components/AISearchBar';
import LiveModeIndicator from '../components/LiveModeIndicator';
import MarketMoodIndicator from '../components/MarketMoodIndicator';
import SignalComparisonTool from '../components/SignalComparisonTool';
import TrustLayerCard from '../components/TrustLayerCard';
import HowItWorksCard from '../components/HowItWorksCard';
import MissedOpportunities from '../components/MissedOpportunities';
import MarketEventsPanel from '../components/MarketEventsPanel';
import HistoryPanels from '../components/HistoryPanels';
import { SignalCardSkeleton } from '../components/LoadingSkeleton';
import { signalApi } from '../services/api';

const Dashboard = () => {
  const [signals, setSignals] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);
  const [selectedSignal, setSelectedSignal] = useState(null);
  const [marketData, setMarketData] = useState(null);
  const [filter, setFilter] = useState('all');
  const [showSearch, setShowSearch] = useState(false);
  const [searchResults, setSearchResults] = useState(null);
  const [isLiveMode, setIsLiveMode] = useState(false);
  const [lastUpdated, setLastUpdated] = useState(null);
  const [newSignalCount, setNewSignalCount] = useState(0);
  const [marketMood, setMarketMood] = useState(null);
  const [missedOpportunities, setMissedOpportunities] = useState([]);
  const [marketEvents, setMarketEvents] = useState([]);
  const [marketEventStatus, setMarketEventStatus] = useState(null);
  const [marketEventsLoading, setMarketEventsLoading] = useState(false);
  const [signalHistory, setSignalHistory] = useState([]);
  const [radarHistory, setRadarHistory] = useState([]);
  const [eventArchive, setEventArchive] = useState([]);
  const [historyLoading, setHistoryLoading] = useState(false);
  const [analysisMode, setAnalysisMode] = useState('beginner');
  const [demoMode, setDemoMode] = useState(false);
  const liveIntervalRef = useRef(null);

  useEffect(() => {
    fetchData();

    // Keyboard shortcut for search
    const handleKeyDown = (e) => {
      if ((e.metaKey || e.ctrlKey) && e.key === 'k') {
        e.preventDefault();
        setShowSearch(true);
      }
    };
    window.addEventListener('keydown', handleKeyDown);
    return () => window.removeEventListener('keydown', handleKeyDown);
  }, [demoMode]);

  // Live mode effect
  useEffect(() => {
    if (isLiveMode) {
      liveIntervalRef.current = setInterval(() => {
        fetchLiveData();
      }, 15000); // 15 seconds
    } else {
      if (liveIntervalRef.current) {
        clearInterval(liveIntervalRef.current);
      }
    }

    return () => {
      if (liveIntervalRef.current) {
        clearInterval(liveIntervalRef.current);
      }
    };
  }, [isLiveMode, demoMode]);

  const fetchData = async () => {
    try {
      setLoading(true);
      setError(null);
      const [signalsData, marketSummary] = await Promise.all([
        signalApi.getSignals(15, false, demoMode),
        signalApi.getMarketSummary(),
      ]);
      setSignals(signalsData);
      setMarketData(marketSummary);

      try {
        const missed = await signalApi.getMissedOpportunities();
        setMissedOpportunities(missed);
      } catch {
        setMissedOpportunities([]);
      }

      try {
        const mood = await signalApi.getMarketMood();
        setMarketMood(mood);
      } catch (moodErr) {
        console.warn('Market mood unavailable:', moodErr);
        setMarketMood(null);
      }

      await fetchMarketEvents(false);
      await fetchHistoryPanels();

      setLastUpdated(new Date().toISOString());
    } catch (err) {
      console.error('Failed to fetch data:', err);
      setError('Unable to load market intelligence right now. Please retry.');
    } finally {
      setLoading(false);
    }
  };

  const fetchMarketEvents = async (forceRefresh = false) => {
    try {
      setMarketEventsLoading(true);
      if (forceRefresh) {
        await signalApi.refreshMarketEvents();
      }

      const [events, status] = await Promise.all([
        signalApi.getMarketEvents(20),
        signalApi.getMarketEventsStatus(),
      ]);
      setMarketEvents(Array.isArray(events) ? events : []);
      setMarketEventStatus(status || null);
    } catch (err) {
      console.warn('Market events unavailable:', err);
      setMarketEvents([]);
      setMarketEventStatus(null);
    } finally {
      setMarketEventsLoading(false);
    }
  };

  const fetchHistoryPanels = async () => {
    try {
      setHistoryLoading(true);
      const [signalsHistoryData, radarRunsData, eventArchiveData] = await Promise.all([
        signalApi.getSignalHistory(30),
        signalApi.getRadarRunHistory(20),
        signalApi.getMarketEventsHistory(30),
      ]);

      setSignalHistory(Array.isArray(signalsHistoryData) ? signalsHistoryData : []);
      setRadarHistory(Array.isArray(radarRunsData) ? radarRunsData : []);
      setEventArchive(Array.isArray(eventArchiveData) ? eventArchiveData : []);
    } catch (err) {
      console.warn('History panels unavailable:', err);
      setSignalHistory([]);
      setRadarHistory([]);
      setEventArchive([]);
    } finally {
      setHistoryLoading(false);
    }
  };

  const fetchLiveData = async () => {
    try {
      const response = await signalApi.getLiveSignals(15, demoMode);
      setSignals(response.signals);
      setNewSignalCount(response.new_count);
      setLastUpdated(response.timestamp);

      // Also refresh market data + mood, without blocking signal updates.
      const summaryPromise = signalApi.getMarketSummary().catch(() => null);
      const moodPromise = signalApi.getMarketMood().catch(() => null);
      const [marketSummary, mood] = await Promise.all([summaryPromise, moodPromise]);

      if (marketSummary) {
        setMarketData(marketSummary);
      }
      if (mood) {
        setMarketMood(mood);
      }
    } catch (err) {
      console.error('Live fetch failed:', err);
    }
  };

  const handleRefresh = () => {
    setSearchResults(null);
    fetchData();
  };

  const handleSignalClick = (signal) => {
    setSelectedSignal(signal);
  };

  const handleCloseDetail = () => {
    setSelectedSignal(null);
  };

  const handleSearchResults = (results) => {
    setSearchResults(results);
    setShowSearch(false);
  };

  const handleToggleLiveMode = () => {
    setIsLiveMode((prev) => !prev);
    if (!isLiveMode) {
      fetchLiveData();
    }
  };

  const handleToggleDemoMode = () => {
    setSearchResults(null);
    setDemoMode((prev) => !prev);
  };

  const clearSearch = () => {
    setSearchResults(null);
  };

  // Determine which signals to show
  const displaySignals = searchResults ? searchResults.signals : signals;

  // Filter signals
  const filteredSignals = displaySignals.filter((signal) => {
    if (filter === 'high-confidence') {
      return signal.confidence_score >= 70;
    }
    if (filter === 'portfolio') {
      return signal.is_portfolio_alert;
    }
    if (filter === 'buy') {
      return signal.suggested_action === 'Buy';
    }
    return true;
  });

  // Stats
  const stats = {
    totalSignals: displaySignals.length,
    highConfidence: displaySignals.filter((s) => s.confidence_score >= 70).length,
    portfolioAlerts: displaySignals.filter((s) => s.is_portfolio_alert).length,
    buySignals: displaySignals.filter((s) => s.suggested_action === 'Buy').length,
  };

  return (
    <div className="flex h-full">
      {/* Main Content */}
      <div className={`flex-1 overflow-y-auto transition-all duration-300 ${selectedSignal ? 'xl:mr-[450px]' : ''}`}>
        {/* Header */}
        <div className="p-4 sm:p-6 border-b border-dark-600">
          <div className="flex flex-col lg:flex-row lg:items-center justify-between mb-6 gap-4">
            <div className="flex flex-wrap items-center gap-3">
              <div className="w-10 h-10 bg-primary bg-opacity-20 rounded-lg flex items-center justify-center">
                <Radar className="w-6 h-6 text-primary" />
              </div>
              <div>
                <h1 className="text-2xl font-bold text-gray-100">Opportunity Radar</h1>
                <p className="text-sm text-gray-500">
                  Decision intelligence for confident Indian equity investing
                </p>
              </div>
            </div>

            <div className="flex items-center gap-3">
              <button
                onClick={handleToggleDemoMode}
                className={`px-3 py-2 text-xs rounded-lg border transition-colors ${
                  demoMode
                    ? 'bg-secondary/20 text-secondary border-secondary/30'
                    : 'bg-dark-600 text-gray-400 border-dark-500 hover:border-dark-400'
                }`}
              >
                {demoMode ? 'Demo Mode: ON' : 'Run Demo'}
              </button>

              <div className="flex items-center bg-dark-600 border border-dark-500 rounded-lg p-1">
                <button
                  onClick={() => setAnalysisMode('beginner')}
                  className={`px-3 py-1.5 text-xs rounded-md transition-colors ${
                    analysisMode === 'beginner' ? 'bg-dark-400 text-gray-100' : 'text-gray-500 hover:text-gray-300'
                  }`}
                >
                  Beginner
                </button>
                <button
                  onClick={() => setAnalysisMode('pro')}
                  className={`px-3 py-1.5 text-xs rounded-md transition-colors ${
                    analysisMode === 'pro' ? 'bg-dark-400 text-gray-100' : 'text-gray-500 hover:text-gray-300'
                  }`}
                >
                  Pro
                </button>
              </div>

              {/* Live Mode */}
              <LiveModeIndicator
                isLive={isLiveMode}
                onToggle={handleToggleLiveMode}
                lastUpdated={lastUpdated}
                newSignalCount={newSignalCount}
              />

              {/* Search Button */}
              <button
                onClick={() => setShowSearch(true)}
                className="flex items-center gap-2 px-4 py-2 bg-dark-600 border border-dark-500 rounded-lg text-gray-400 hover:text-gray-200 hover:border-dark-400 transition-all"
              >
                <Search className="w-4 h-4" />
                <span className="text-sm">Search</span>
                <kbd className="hidden md:inline-block px-2 py-0.5 bg-dark-500 rounded text-xs text-gray-500">
                  ⌘K
                </kbd>
              </button>

              <button onClick={handleRefresh} className="btn-secondary">
                Refresh
              </button>
            </div>
          </div>

          {/* Search Results Banner */}
          {searchResults && (
            <div className="mb-4 p-4 bg-primary/10 border border-primary/30 rounded-lg">
              <div className="flex items-start justify-between">
                <div className="flex items-start gap-3">
                  <Sparkles className="w-5 h-5 text-primary mt-0.5" />
                  <div>
                    <p className="text-sm font-medium text-primary">
                      {searchResults.query_interpretation}
                    </p>
                    <p className="text-sm text-gray-400 mt-1">
                      {searchResults.explanation}
                    </p>
                    {searchResults.citations && searchResults.citations.length > 0 && (
                      <div className="mt-2 flex flex-wrap gap-2">
                        {searchResults.citations.slice(0, 4).map((citation, idx) => (
                          <span
                            key={`${citation.source}-${idx}`}
                            className="text-[11px] px-2 py-0.5 rounded-full bg-dark-600 text-gray-300 border border-dark-500"
                            title={citation.detail}
                          >
                            Source: {citation.source}
                          </span>
                        ))}
                      </div>
                    )}
                  </div>
                </div>
                <button
                  onClick={clearSearch}
                  className="text-gray-500 hover:text-gray-300 text-sm"
                >
                  Clear
                </button>
              </div>
            </div>
          )}

          {/* Stats Row */}
          <div className="mb-4">
            <MarketMoodIndicator moodData={marketMood} />
          </div>

          <div className="grid grid-cols-2 xl:grid-cols-4 gap-3 sm:gap-4">
            <div className="stat-card hover:border-dark-400 transition-colors cursor-pointer" onClick={() => setFilter('all')}>
              <div className="flex items-center gap-2 text-gray-500 text-sm mb-1">
                <Bell className="w-4 h-4" />
                <span>Active Signals</span>
              </div>
              <p className="text-2xl font-bold text-gray-100">{stats.totalSignals}</p>
            </div>
            <div className="stat-card hover:border-dark-400 transition-colors cursor-pointer" onClick={() => setFilter('high-confidence')}>
              <div className="flex items-center gap-2 text-gray-500 text-sm mb-1">
                <TrendingUp className="w-4 h-4" />
                <span>High Confidence</span>
              </div>
              <p className="text-2xl font-bold text-primary">{stats.highConfidence}</p>
            </div>
            <div className="stat-card hover:border-dark-400 transition-colors cursor-pointer" onClick={() => setFilter('buy')}>
              <div className="flex items-center gap-2 text-gray-500 text-sm mb-1">
                <Zap className="w-4 h-4" />
                <span>Buy Signals</span>
              </div>
              <p className="text-2xl font-bold text-primary">{stats.buySignals}</p>
            </div>
            <div className="stat-card hover:border-dark-400 transition-colors cursor-pointer" onClick={() => setFilter('portfolio')}>
              <div className="flex items-center gap-2 text-gray-500 text-sm mb-1">
                <Zap className="w-4 h-4 text-warning" />
                <span>Portfolio Alerts</span>
              </div>
              <p className="text-2xl font-bold text-warning">{stats.portfolioAlerts}</p>
            </div>
          </div>
        </div>

        {/* Filters */}
        <div className="px-4 sm:px-6 py-4 border-b border-dark-600">
          <div className="flex items-center gap-2 overflow-x-auto no-scrollbar min-w-0">
            <span className="text-sm text-gray-500 shrink-0">Filter:</span>
            {[
              { id: 'all', label: 'All Signals' },
              { id: 'high-confidence', label: 'High Confidence' },
              { id: 'buy', label: 'Buy Only' },
              { id: 'portfolio', label: 'Portfolio' },
            ].map((f) => (
              <button
                key={f.id}
                onClick={() => setFilter(f.id)}
                className={`px-4 py-2 text-sm rounded-lg transition-colors ${
                  filter === f.id
                    ? 'bg-dark-500 text-gray-100'
                    : 'text-gray-500 hover:text-gray-300'
                } shrink-0`}
              >
                {f.label}
              </button>
            ))}
          </div>
        </div>

        {/* Content */}
        <div className="p-4 sm:p-6">
          <div className="grid grid-cols-12 gap-6">
            {/* Signals Grid */}
            <div className="col-span-12 xl:col-span-9">
              {loading ? (
                <div className="grid grid-cols-1 md:grid-cols-2 2xl:grid-cols-3 gap-4">
                  {[...Array(6)].map((_, i) => (
                    <SignalCardSkeleton key={i} />
                  ))}
                </div>
              ) : error ? (
                <EmptyState
                  title="Failed to load signals"
                  message={error}
                  action={{ label: 'Try Again', onClick: handleRefresh }}
                />
              ) : filteredSignals.length === 0 ? (
                <EmptyState
                  title="No signals found"
                  message={
                    filter !== 'all'
                      ? 'Try changing your filter to see more signals.'
                      : 'No trading opportunities detected at the moment.'
                  }
                />
              ) : (
                <div className="grid grid-cols-1 md:grid-cols-2 2xl:grid-cols-3 gap-4">
                  {filteredSignals.map((signal) => (
                    <SignalCard
                      key={signal.id}
                      signal={signal}
                      onClick={() => handleSignalClick(signal)}
                      isSelected={selectedSignal?.id === signal.id}
                    />
                  ))}
                </div>
              )}
            </div>

            {/* Market Overview Sidebar */}
            <div className="col-span-12 xl:col-span-3 space-y-4">
              <MarketSummary data={marketData} />
              <TrustLayerCard />
              <HowItWorksCard />
              <MissedOpportunities items={missedOpportunities} />
              <MarketEventsPanel
                events={marketEvents}
                status={marketEventStatus}
                loading={marketEventsLoading}
                onRefresh={() => fetchMarketEvents(true)}
              />
              <HistoryPanels
                signalHistory={signalHistory}
                radarHistory={radarHistory}
                eventArchive={eventArchive}
                loading={historyLoading}
                onRefresh={fetchHistoryPanels}
              />

              {/* Quick Stats */}
              <div className="card">
                <h3 className="font-semibold text-gray-100 mb-3">Signal Breakdown</h3>
                <div className="space-y-2">
                  <div className="flex justify-between text-sm">
                    <span className="text-gray-500">Buy Signals</span>
                    <span className="text-primary font-medium">
                      {displaySignals.filter((s) => s.suggested_action === 'Buy').length}
                    </span>
                  </div>
                  <div className="flex justify-between text-sm">
                    <span className="text-gray-500">Watch Signals</span>
                    <span className="text-secondary font-medium">
                      {displaySignals.filter((s) => s.suggested_action === 'Watch').length}
                    </span>
                  </div>
                  <div className="flex justify-between text-sm">
                    <span className="text-gray-500">Hold Signals</span>
                    <span className="text-warning font-medium">
                      {displaySignals.filter((s) => s.suggested_action === 'Hold').length}
                    </span>
                  </div>
                  <div className="flex justify-between text-sm">
                    <span className="text-gray-500">Avoid Signals</span>
                    <span className="text-danger font-medium">
                      {displaySignals.filter((s) => s.suggested_action === 'Avoid').length}
                    </span>
                  </div>
                </div>
              </div>

              {/* Conviction Leaderboard */}
              <div className="card">
                <h3 className="font-semibold text-gray-100 mb-3">Top Conviction</h3>
                <div className="space-y-2">
                  {displaySignals
                    .filter((s) => s.conviction_score)
                    .sort((a, b) => b.conviction_score.overall_score - a.conviction_score.overall_score)
                    .slice(0, 3)
                    .map((signal, idx) => (
                      <button
                        key={signal.id}
                        onClick={() => handleSignalClick(signal)}
                        className="w-full flex items-center justify-between p-2 rounded-lg hover:bg-dark-500 transition-colors"
                      >
                        <div className="flex items-center gap-2">
                          <span className={`w-5 h-5 rounded-full flex items-center justify-center text-xs font-bold ${
                            idx === 0 ? 'bg-primary text-dark-900' : 'bg-dark-400 text-gray-400'
                          }`}>
                            {idx + 1}
                          </span>
                          <span className="text-sm text-gray-300">{signal.stock_name}</span>
                        </div>
                        <span className="text-sm font-semibold text-primary">
                          {signal.conviction_score.overall_score}/10
                        </span>
                      </button>
                    ))}
                </div>
              </div>

              <SignalComparisonTool signals={displaySignals} onSelect={handleSignalClick} />
            </div>
          </div>
        </div>
      </div>

      {/* Detail Panel */}
      {selectedSignal && (
        <div className="fixed right-0 top-0 h-screen z-20 w-full sm:w-auto">
          <DetailPanel signal={selectedSignal} analysisMode={analysisMode} onClose={handleCloseDetail} />
        </div>
      )}

      {/* AI Search Modal */}
      {showSearch && (
        <AISearchBar
          onSearchResults={handleSearchResults}
          onClose={() => setShowSearch(false)}
        />
      )}
    </div>
  );
};

export default Dashboard;
