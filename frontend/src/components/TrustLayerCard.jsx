import React from 'react';
import { ShieldCheck, Info, Scale } from 'lucide-react';

const TrustLayerCard = () => {
  return (
    <div className="card">
      <h3 className="font-semibold text-gray-100 mb-3 flex items-center gap-2">
        <ShieldCheck className="w-4 h-4 text-primary" />
        Why You Can Trust These Signals
      </h3>

      <div className="space-y-2 text-xs text-gray-400 leading-relaxed">
        <p className="flex items-start gap-2">
          <Info className="w-3.5 h-3.5 mt-0.5 text-gray-500" />
          Signals combine technical, fundamental, sentiment, and insider cues with transparent score breakdown.
        </p>
        <p className="flex items-start gap-2">
          <Scale className="w-3.5 h-3.5 mt-0.5 text-gray-500" />
          Every recommendation includes a risk lens, confidence context, and a Why Not section for balanced decisions.
        </p>
      </div>

      <div className="mt-3 p-2.5 rounded-lg bg-dark-600 border border-dark-500 text-[11px] text-gray-500 leading-relaxed">
        Disclaimer: This is decision support, not guaranteed financial advice. Market conditions can change rapidly.
      </div>
    </div>
  );
};

export default TrustLayerCard;
