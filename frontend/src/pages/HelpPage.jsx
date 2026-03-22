import React from 'react';
import { HelpCircle, BookOpen, LifeBuoy, Sparkles } from 'lucide-react';

const HelpPage = () => {
  const faqs = [
    {
      q: 'What does confidence score mean?',
      a: 'Confidence score estimates signal reliability from combined technical, event, and historical indicators.',
    },
    {
      q: 'Should I always follow Buy suggestions?',
      a: 'No. Use suggestions as decision support. Always match with your own risk profile and time horizon.',
    },
    {
      q: 'How often are signals refreshed?',
      a: 'In Live Mode, signals refresh automatically every few seconds with backend-driven updates.',
    },
  ];

  return (
    <div className="h-full overflow-y-auto p-4 sm:p-6">
      <div className="max-w-4xl mx-auto">
        <div className="mb-6">
          <h1 className="text-2xl font-bold text-gray-100 flex items-center gap-3">
            <HelpCircle className="w-6 h-6 text-primary" />
            Help
          </h1>
          <p className="text-sm text-gray-500 mt-1">
            Product guidance, FAQs, and support resources.
          </p>
        </div>

        <section className="card mb-4">
          <h2 className="text-lg font-semibold text-gray-100 flex items-center gap-2 mb-3">
            <BookOpen className="w-5 h-5 text-primary" />
            Quick Start
          </h2>
          <ol className="space-y-2 text-sm text-gray-300 list-decimal pl-5">
            <li>Open Opportunity Radar and review top conviction signals.</li>
            <li>Use Signal Detail to inspect risks, timeline, and explanation mode.</li>
            <li>Compare two signals before taking any action.</li>
            <li>Use portfolio and alert filters for relevance.</li>
          </ol>
        </section>

        <section className="card mb-4">
          <h2 className="text-lg font-semibold text-gray-100 flex items-center gap-2 mb-3">
            <Sparkles className="w-5 h-5 text-secondary" />
            Frequently Asked Questions
          </h2>
          <div className="space-y-3">
            {faqs.map((item) => (
              <details key={item.q} className="bg-dark-700/50 rounded-lg px-3 py-2">
                <summary className="cursor-pointer text-sm text-gray-200">{item.q}</summary>
                <p className="text-sm text-gray-400 mt-2">{item.a}</p>
              </details>
            ))}
          </div>
        </section>

        <section className="card border-primary/30 bg-primary/5">
          <h3 className="text-gray-100 font-medium flex items-center gap-2">
            <LifeBuoy className="w-4 h-4 text-primary" />
            Need more support?
          </h3>
          <p className="text-sm text-gray-400 mt-2">
            This help center is the first version. We can add issue reporting, feedback collection, and in-app walkthroughs next.
          </p>
        </section>
      </div>
    </div>
  );
};

export default HelpPage;
