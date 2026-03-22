/**
 * Main App Component - StockPulse AI
 */
import React, { useState, useCallback } from 'react';
import { BrowserRouter as Router, Routes, Route, NavLink } from 'react-router-dom';
import { LayoutDashboard, Bell, Briefcase, TrendingUp, Settings, HelpCircle } from 'lucide-react';
import Sidebar from './components/Sidebar';
import TopBar from './components/TopBar';
import Dashboard from './pages/Dashboard';
import Alerts from './pages/Alerts';
import Portfolio from './pages/Portfolio';
import MarketTrends from './pages/MarketTrends';
import SettingsPage from './pages/SettingsPage';
import HelpPage from './pages/HelpPage';

function App() {
  const [refreshKey, setRefreshKey] = useState(0);

  const handleRefresh = useCallback(() => {
    setRefreshKey((prev) => prev + 1);
  }, []);

  return (
    <Router>
      <div className="flex min-h-screen bg-dark-900 overflow-x-hidden">
        {/* Sidebar */}
        <Sidebar />

        {/* Main Content Area */}
        <div className="flex-1 lg:ml-64 ml-0 flex flex-col h-screen min-w-0">
          {/* Top Bar */}
          <TopBar onRefresh={handleRefresh} />

          {/* Page Content */}
          <main className="flex-1 overflow-hidden pb-16 lg:pb-0">
            <Routes>
              <Route path="/" element={<Dashboard key={refreshKey} />} />
              <Route path="/alerts" element={<Alerts key={refreshKey} />} />
              <Route path="/portfolio" element={<Portfolio key={refreshKey} />} />
              <Route path="/market-trends" element={<MarketTrends />} />
              <Route path="/settings" element={<SettingsPage />} />
              <Route path="/help" element={<HelpPage />} />
            </Routes>
          </main>

          {/* Mobile Bottom Nav */}
          <nav className="lg:hidden fixed bottom-0 left-0 right-0 z-40 bg-dark-800/95 backdrop-blur border-t border-dark-600">
            <div className="flex items-center gap-1 px-2 py-2 overflow-x-auto no-scrollbar">
              {[
                { path: '/', label: 'Radar', icon: LayoutDashboard },
                { path: '/alerts', label: 'Alerts', icon: Bell },
                { path: '/portfolio', label: 'Portfolio', icon: Briefcase },
                { path: '/market-trends', label: 'Trends', icon: TrendingUp },
                { path: '/settings', label: 'Settings', icon: Settings },
                { path: '/help', label: 'Help', icon: HelpCircle },
              ].map((item) => (
                <NavLink
                  key={item.path}
                  to={item.path}
                  className={({ isActive }) =>
                    `flex flex-col items-center justify-center gap-1 py-1 px-2 min-w-[72px] rounded-lg text-xs transition-colors ${
                      isActive ? 'text-primary bg-primary/10' : 'text-gray-500'
                    }`
                  }
                >
                  <item.icon className="w-4 h-4" />
                  <span>{item.label}</span>
                </NavLink>
              ))}
            </div>
          </nav>
        </div>
      </div>
    </Router>
  );
}

export default App;
