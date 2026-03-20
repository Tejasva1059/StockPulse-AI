import React from 'react';
import { Database, Sparkles, Radar, Target } from 'lucide-react';

const Step = ({ icon: Icon, title, isLast }) => (
  <div className="flex items-center gap-2">
    <div className="w-7 h-7 rounded-lg bg-dark-500 border border-dark-400 flex items-center justify-center">
      <Icon className="w-3.5 h-3.5 text-primary" />
    </div>
    <span className="text-xs text-gray-300">{title}</span>
    {!isLast && <span className="text-gray-600 text-xs">→</span>}
  </div>
);

const HowItWorksCard = () => {
  return (
    <div className="card">
      <h3 className="font-semibold text-gray-100 mb-3">How It Works</h3>
      <div className="flex flex-wrap gap-2">
        <Step icon={Database} title="Data" />
        <Step icon={Sparkles} title="AI Analysis" />
        <Step icon={Radar} title="Signal" />
        <Step icon={Target} title="Decision" isLast />
      </div>
    </div>
  );
};

export default HowItWorksCard;
