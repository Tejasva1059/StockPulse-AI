import React, { useEffect, useMemo, useState } from 'react';
import { TrendingUp, Activity, Flame, RefreshCw } from 'lucide-react';
import { signalApi } from '../services/api';

const MarketTrends = () => {
  const [market, setMarket] = useState(null);
  const [mood, setMood] = useState(null);
  const [signals, setSignals] = useState([]);
  const [loading, setLoading] = useState(true);
  const [videoPack, setVideoPack] = useState(null);
  const [videoLoading, setVideoLoading] = useState(false);

  const fetchTrendData = async () => {
    try {
      setLoading(true);
      const [marketSummary, marketMood, trendSignals] = await Promise.all([
        signalApi.getMarketSummary(),
        signalApi.getMarketMood().catch(() => null),
        signalApi.getSignals(20, false, false),
      ]);

      setMarket(marketSummary);
      setMood(marketMood);
      setSignals(Array.isArray(trendSignals) ? trendSignals : []);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchTrendData();
  }, []);

  const handleGenerateVideo = async () => {
    try {
      setVideoLoading(true);
      const result = await signalApi.generateMarketVideo(60, 'daily-market-wrap');
      setVideoPack(result);
    } finally {
      setVideoLoading(false);
    }
  };

  const topConviction = useMemo(() => {
    return [...signals]
      .sort((a, b) => (b.confidence_score || 0) - (a.confidence_score || 0))
      .slice(0, 5);
  }, [signals]);

  const trendToneClass = (value) => (value >= 0 ? 'text-primary' : 'text-danger');

  return (
    <div className="h-full overflow-y-auto p-4 sm:p-6">
      <div className="max-w-6xl mx-auto">
        <div className="mb-6 flex items-center justify-between gap-3">
          <div>
          <h1 className="text-2xl font-bold text-gray-100 flex items-center gap-3">
            <TrendingUp className="w-6 h-6 text-primary" />
            Market Trends
          </h1>
          <p className="text-sm text-gray-500 mt-1">
              Snapshot of market direction, momentum, and actionable leaders.
          </p>
          </div>
          <button onClick={fetchTrendData} className="btn-secondary flex items-center gap-2" disabled={loading}>
            <RefreshCw className={`w-4 h-4 ${loading ? 'animate-spin' : ''}`} />
            Refresh
          </button>
        </div>

        <section className="grid grid-cols-1 md:grid-cols-3 gap-4 mb-6">
          <div className="card">
            <div className="text-xs text-gray-500 mb-2">NIFTY 50</div>
            <div className="text-xl font-semibold text-gray-100">{market ? market.nifty_50.toFixed(2) : '--'}</div>
            <div className={`text-sm mt-1 ${market ? trendToneClass(market.nifty_change) : 'text-gray-500'}`}>
              {market ? `${market.nifty_change >= 0 ? '+' : ''}${market.nifty_change_percent.toFixed(2)}%` : 'Loading...'}
            </div>
          </div>
          <div className="card">
            <div className="text-xs text-gray-500 mb-2">BANK NIFTY</div>
            <div className="text-xl font-semibold text-gray-100">{market ? market.bank_nifty.toFixed(2) : '--'}</div>
            <div className={`text-sm mt-1 ${market ? trendToneClass(market.bank_nifty_change) : 'text-gray-500'}`}>
              {market ? `${market.bank_nifty_change >= 0 ? '+' : ''}${market.bank_nifty_change_percent.toFixed(2)}%` : 'Loading...'}
            </div>
          </div>
          <div className="card">
            <div className="text-xs text-gray-500 mb-2">Market Mood</div>
            <div className="text-xl font-semibold text-gray-100">{mood?.mood || 'Neutral'}</div>
            <div className="text-sm mt-1 text-gray-400">
              {mood?.summary || 'Evaluating market breadth and momentum...'}
            </div>
          </div>
        </section>

        <section className="grid grid-cols-1 xl:grid-cols-2 gap-4">
          <div className="card">
            <h2 className="text-lg font-semibold text-gray-100 flex items-center gap-2 mb-3">
              <Flame className="w-5 h-5 text-warning" />
              Top Conviction Leaders
            </h2>
            <div className="space-y-2">
              {topConviction.map((s) => (
                <div key={s.id} className="flex items-center justify-between p-2 rounded-lg bg-dark-600/40">
                  <div>
                    <div className="text-sm text-gray-100">{s.stock_name}</div>
                    <div className="text-xs text-gray-500">{s.stock_symbol}</div>
                  </div>
                  <div className="text-sm font-semibold text-primary">{s.confidence_score}%</div>
                </div>
              ))}
              {topConviction.length === 0 && <div className="text-sm text-gray-500">No trend leaders available right now.</div>}
            </div>
          </div>

          <div className="card">
            <h2 className="text-lg font-semibold text-gray-100 flex items-center gap-2 mb-3">
              <Activity className="w-5 h-5 text-secondary" />
              Trend Health
            </h2>
            <div className="space-y-3 text-sm">
              <div className="flex justify-between"><span className="text-gray-500">Signals considered</span><span className="text-gray-100">{signals.length}</span></div>
              <div className="flex justify-between"><span className="text-gray-500">Buy momentum</span><span className="text-primary">{signals.filter((s) => s.suggested_action === 'Buy').length}</span></div>
              <div className="flex justify-between"><span className="text-gray-500">Caution (Avoid)</span><span className="text-danger">{signals.filter((s) => s.suggested_action === 'Avoid').length}</span></div>
              <div className="flex justify-between"><span className="text-gray-500">High confidence (70+)</span><span className="text-gray-200">{signals.filter((s) => (s.confidence_score || 0) >= 70).length}</span></div>
            </div>
          </div>
        </section>

        <section className="mt-6 card">
          <div className="flex flex-wrap items-center justify-between gap-3 mb-3">
            <h2 className="text-lg font-semibold text-gray-100">AI Market Video Engine</h2>
            <button
              onClick={handleGenerateVideo}
              className="btn-secondary"
              disabled={videoLoading}
            >
              {videoLoading ? 'Generating storyboard...' : 'Generate 60s Market Video'}
            </button>
          </div>

          {videoPack ? (
            <div className="space-y-3">
              <div className="bg-dark-600/40 rounded-lg p-3 border border-dark-500">
                <p className="text-sm text-primary font-medium">{videoPack.headline}</p>
                <p className="text-xs text-gray-500 mt-1">{videoPack.script}</p>
              </div>

              <div className="grid grid-cols-1 md:grid-cols-3 gap-3 text-sm">
                <div className="bg-dark-600/40 rounded-lg p-3 border border-dark-500">
                  <p className="text-gray-500 text-xs">FII / DII Flow</p>
                  <p className="text-gray-200 mt-1">{videoPack.fii_dii_flow}</p>
                </div>
                <div className="bg-dark-600/40 rounded-lg p-3 border border-dark-500">
                  <p className="text-gray-500 text-xs">Sector Rotation</p>
                  <p className="text-gray-200 mt-1">{(videoPack.sector_rotation || []).join(', ')}</p>
                </div>
                <div className="bg-dark-600/40 rounded-lg p-3 border border-dark-500">
                  <p className="text-gray-500 text-xs">IPO Tracker</p>
                  <p className="text-gray-200 mt-1">{(videoPack.ipo_tracker || []).join(' | ')}</p>
                </div>
              </div>

              <div className="space-y-2">
                {(videoPack.scenes || []).map((scene, idx) => (
                  <div key={`${scene.title}-${idx}`} className="bg-dark-600/40 rounded-lg p-3 border border-dark-500">
                    <div className="flex items-center justify-between gap-2">
                      <p className="text-sm font-medium text-gray-100">{scene.title}</p>
                      <span className="text-xs text-gray-500">{scene.start_second}s - {scene.end_second}s</span>
                    </div>
                    <p className="text-xs text-gray-400 mt-1">{scene.narration}</p>
                    <p className="text-[11px] text-gray-500 mt-1">Visual: {scene.visual}</p>
                  </div>
                ))}
              </div>
            </div>
          ) : (
            <p className="text-sm text-gray-500">Generate a 30-90 second market wrap storyboard with race chart, sector rotation, FII/DII flow, and IPO tracker segments.</p>
          )}
        </section>
      </div>
    </div>
  );
};

export default MarketTrends;
