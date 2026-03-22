import React, { useEffect, useState } from 'react';
import { Settings, Save, Bell, Gauge, Sparkles } from 'lucide-react';

const SettingsPage = () => {
  const [prefs, setPrefs] = useState({
    defaultMode: 'beginner',
    enableLiveModeByDefault: false,
    showConfidenceDisclaimer: true,
    notificationLevel: 'important',
  });
  const [saved, setSaved] = useState(false);

  useEffect(() => {
    const stored = localStorage.getItem('stockpulse_prefs');
    if (stored) {
      try {
        setPrefs(JSON.parse(stored));
      } catch {
        // Ignore invalid local preference payloads.
      }
    }
  }, []);

  const updatePref = (key, value) => {
    setPrefs((prev) => ({ ...prev, [key]: value }));
    setSaved(false);
  };

  const handleSave = () => {
    localStorage.setItem('stockpulse_prefs', JSON.stringify(prefs));
    setSaved(true);
    setTimeout(() => setSaved(false), 1500);
  };

  return (
    <div className="h-full overflow-y-auto p-4 sm:p-6">
      <div className="max-w-4xl mx-auto">
        <div className="mb-6">
          <h1 className="text-2xl font-bold text-gray-100 flex items-center gap-3">
            <Settings className="w-6 h-6 text-primary" />
            Settings
          </h1>
          <p className="text-sm text-gray-500 mt-1">
            Personalization, preferences, and account controls.
          </p>
        </div>

        <section className="card mb-4">
          <h2 className="text-lg font-semibold text-gray-100 flex items-center gap-2 mb-4">
            <Gauge className="w-5 h-5 text-primary" />
            Experience Preferences
          </h2>

          <div className="space-y-4 text-sm">
            <div>
              <label className="text-gray-400 block mb-2">Default analysis mode</label>
              <div className="flex gap-2">
                {['beginner', 'pro'].map((mode) => (
                  <button
                    key={mode}
                    onClick={() => updatePref('defaultMode', mode)}
                    className={`px-3 py-2 rounded-lg border ${prefs.defaultMode === mode ? 'bg-dark-500 border-dark-300 text-gray-100' : 'bg-dark-700 border-dark-500 text-gray-500'}`}
                  >
                    {mode === 'beginner' ? 'Beginner' : 'Pro'}
                  </button>
                ))}
              </div>
            </div>

            <label className="flex items-center justify-between bg-dark-700/50 rounded-lg px-3 py-2">
              <span className="text-gray-300">Enable live mode by default</span>
              <input type="checkbox" checked={prefs.enableLiveModeByDefault} onChange={(e) => updatePref('enableLiveModeByDefault', e.target.checked)} />
            </label>

            <label className="flex items-center justify-between bg-dark-700/50 rounded-lg px-3 py-2">
              <span className="text-gray-300">Show confidence disclaimers</span>
              <input type="checkbox" checked={prefs.showConfidenceDisclaimer} onChange={(e) => updatePref('showConfidenceDisclaimer', e.target.checked)} />
            </label>
          </div>
        </section>

        <section className="card mb-4">
          <h2 className="text-lg font-semibold text-gray-100 flex items-center gap-2 mb-4">
            <Bell className="w-5 h-5 text-secondary" />
            Alert Preferences
          </h2>
          <label className="text-gray-400 block mb-2 text-sm">Notification level</label>
          <select
            value={prefs.notificationLevel}
            onChange={(e) => updatePref('notificationLevel', e.target.value)}
            className="input w-full max-w-sm"
          >
            <option value="all">All signals</option>
            <option value="important">Important only</option>
            <option value="high-confidence">High confidence only</option>
          </select>
        </section>

        <section className="card border-primary/30 bg-primary/5 flex items-center justify-between gap-3">
          <div>
            <h3 className="text-gray-100 font-medium flex items-center gap-2">
              <Sparkles className="w-4 h-4 text-primary" />
              Save local preferences
            </h3>
            <p className="text-xs text-gray-500 mt-1">These settings are stored on this browser only.</p>
          </div>
          <button onClick={handleSave} className="btn-primary flex items-center gap-2">
            <Save className="w-4 h-4" />
            {saved ? 'Saved' : 'Save'}
          </button>
        </section>
      </div>
    </div>
  );
};

export default SettingsPage;
