/**
 * Source Tags Component - Shows signal sources
 */
import React from 'react';
import { FileText, BarChart, Newspaper, User, Building, AlertCircle } from 'lucide-react';

const SourceTags = ({ sources }) => {
  if (!sources || sources.length === 0) return null;

  const getSourceConfig = (source) => {
    const configs = {
      'NSE Filing': {
        icon: FileText,
        color: 'bg-blue-500/20 text-blue-400 border-blue-500/30',
      },
      'BSE Announcement': {
        icon: Building,
        color: 'bg-purple-500/20 text-purple-400 border-purple-500/30',
      },
      'Earnings Report': {
        icon: BarChart,
        color: 'bg-green-500/20 text-green-400 border-green-500/30',
      },
      News: {
        icon: Newspaper,
        color: 'bg-yellow-500/20 text-yellow-400 border-yellow-500/30',
      },
      'Technical Analysis': {
        icon: BarChart,
        color: 'bg-cyan-500/20 text-cyan-400 border-cyan-500/30',
      },
      'Insider Disclosure': {
        icon: User,
        color: 'bg-orange-500/20 text-orange-400 border-orange-500/30',
      },
      'Analyst Report': {
        icon: FileText,
        color: 'bg-pink-500/20 text-pink-400 border-pink-500/30',
      },
    };

    return (
      configs[source] || {
        icon: AlertCircle,
        color: 'bg-gray-500/20 text-gray-400 border-gray-500/30',
      }
    );
  };

  return (
    <div className="flex flex-wrap gap-2">
      {sources.map((source, idx) => {
        const config = getSourceConfig(source);
        const Icon = config.icon;

        return (
          <span
            key={idx}
            className={`inline-flex items-center gap-1.5 px-2.5 py-1 rounded-full text-xs font-medium border ${config.color}`}
          >
            <Icon className="w-3 h-3" />
            {source}
          </span>
        );
      })}
    </div>
  );
};

export default SourceTags;
