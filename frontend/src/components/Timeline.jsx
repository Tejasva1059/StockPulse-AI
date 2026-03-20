/**
 * Timeline Component - Chronological events display
 */
import React from 'react';
import { Calendar, TrendingUp, TrendingDown, Minus, FileText, BarChart, Newspaper } from 'lucide-react';

const Timeline = ({ events }) => {
  if (!events || events.length === 0) return null;

  const getImpactIcon = (impact) => {
    switch (impact) {
      case 'Positive':
        return <TrendingUp className="w-4 h-4 text-primary" />;
      case 'Negative':
        return <TrendingDown className="w-4 h-4 text-danger" />;
      default:
        return <Minus className="w-4 h-4 text-gray-500" />;
    }
  };

  const getSourceIcon = (source) => {
    if (source.includes('Filing') || source.includes('Disclosure')) {
      return <FileText className="w-3 h-3" />;
    }
    if (source.includes('Analysis') || source.includes('Report')) {
      return <BarChart className="w-3 h-3" />;
    }
    return <Newspaper className="w-3 h-3" />;
  };

  const getImpactColor = (impact) => {
    switch (impact) {
      case 'Positive':
        return 'border-primary bg-primary/10';
      case 'Negative':
        return 'border-danger bg-danger/10';
      default:
        return 'border-gray-600 bg-dark-500';
    }
  };

  return (
    <div className="bg-dark-600 rounded-lg p-4">
      <div className="flex items-center gap-2 mb-4">
        <Calendar className="w-4 h-4 text-gray-500" />
        <h3 className="text-sm font-medium text-gray-400">Event Timeline</h3>
      </div>

      <div className="relative">
        {/* Vertical Line */}
        <div className="absolute left-3 top-2 bottom-2 w-0.5 bg-dark-400" />

        <div className="space-y-4">
          {events.map((event, idx) => (
            <div key={idx} className="relative pl-8">
              {/* Timeline Dot */}
              <div
                className={`absolute left-0 top-1 w-6 h-6 rounded-full border-2 flex items-center justify-center ${getImpactColor(
                  event.impact
                )}`}
              >
                {getImpactIcon(event.impact)}
              </div>

              {/* Event Content */}
              <div className="bg-dark-500 rounded-lg p-3 hover:bg-dark-400 transition-colors">
                <div className="flex items-center justify-between mb-1">
                  <span className="text-xs font-medium text-gray-500">{event.date}</span>
                  <span
                    className={`flex items-center gap-1 px-2 py-0.5 rounded text-xs ${
                      event.impact === 'Positive'
                        ? 'bg-primary/20 text-primary'
                        : event.impact === 'Negative'
                        ? 'bg-danger/20 text-danger'
                        : 'bg-dark-400 text-gray-400'
                    }`}
                  >
                    {getSourceIcon(event.source)}
                    {event.source}
                  </span>
                </div>

                <h4 className="text-sm font-medium text-gray-200 mb-1">{event.title}</h4>
                <p className="text-xs text-gray-500">{event.description}</p>
              </div>
            </div>
          ))}
        </div>
      </div>
    </div>
  );
};

export default Timeline;
