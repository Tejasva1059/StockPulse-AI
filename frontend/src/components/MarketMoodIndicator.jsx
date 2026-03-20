import React from 'react';
import { Smile, Meh, Frown, TrendingUp, Activity } from 'lucide-react';

const moodConfig = {
  Bullish: {
    icon: Smile,
    badge: 'text-primary bg-primary/15 border-primary/30',
  },
  Bearish: {
    icon: Frown,
    badge: 'text-danger bg-danger/15 border-danger/30',
  },
  Neutral: {
    icon: Meh,
    badge: 'text-warning bg-warning/15 border-warning/30',
  },
};

const MarketMoodIndicator = ({ moodData }) => {
  if (!moodData) return null;

  const config = moodConfig[moodData.mood] || moodConfig.Neutral;
  const MoodIcon = config.icon;

  return (
    <div className="card">
      <div className="flex items-center justify-between gap-3">
        <div className="flex items-center gap-2">
          <Activity className="w-4 h-4 text-gray-500" />
          <span className="text-sm text-gray-400">Market Mood</span>
        </div>
        <span className={`inline-flex items-center gap-1 px-2.5 py-1 border rounded-full text-xs font-semibold ${config.badge}`}>
          <MoodIcon className="w-3.5 h-3.5" />
          {moodData.mood}
        </span>
      </div>

      <div className="mt-3 grid grid-cols-2 gap-3 text-sm">
        <div className="bg-dark-500 rounded-lg p-3">
          <p className="text-gray-500 text-xs">Positive Signals</p>
          <p className="text-gray-200 font-semibold mt-1">{moodData.positive_signal_percent}%</p>
        </div>
        <div className="bg-dark-500 rounded-lg p-3">
          <p className="text-gray-500 text-xs">NIFTY Move</p>
          <p className={`font-semibold mt-1 ${moodData.index_movement_percent >= 0 ? 'text-primary' : 'text-danger'}`}>
            {moodData.index_movement_percent >= 0 ? '+' : ''}{moodData.index_movement_percent}%
          </p>
        </div>
      </div>

      <p className="mt-3 text-xs text-gray-500 leading-relaxed flex items-start gap-2">
        <TrendingUp className="w-3.5 h-3.5 mt-0.5 text-gray-500" />
        <span>{moodData.explanation}</span>
      </p>
    </div>
  );
};

export default MarketMoodIndicator;
