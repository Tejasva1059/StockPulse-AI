/**
 * Sidebar Component - Zerodha-inspired navigation
 */
import React from 'react';
import { NavLink } from 'react-router-dom';
import {
  LayoutDashboard,
  Bell,
  Briefcase,
  TrendingUp,
  Settings,
  HelpCircle,
  Zap,
} from 'lucide-react';

const Sidebar = () => {
  const navItems = [
    { path: '/', icon: LayoutDashboard, label: 'Dashboard' },
    { path: '/alerts', icon: Bell, label: 'Alerts' },
    { path: '/portfolio', icon: Briefcase, label: 'Portfolio' },
  ];

  return (
    <aside className="hidden lg:flex w-64 bg-dark-800 h-screen fixed left-0 top-0 border-r border-dark-600 flex-col">
      {/* Logo */}
      <div className="p-6 border-b border-dark-600">
        <div className="flex items-center gap-3">
          <div className="w-10 h-10 bg-gradient-to-br from-primary to-secondary rounded-xl flex items-center justify-center shadow-lg shadow-primary/20">
            <Zap className="w-6 h-6 text-dark-900" />
          </div>
          <div>
            <h1 className="text-lg font-bold text-gray-100">StockPulse</h1>
            <p className="text-xs text-gray-500">AI Opportunity Radar</p>
          </div>
        </div>
      </div>

      {/* Navigation */}
      <nav className="flex-1 p-4">
        <ul className="space-y-2">
          {navItems.map((item) => (
            <li key={item.path}>
              <NavLink
                to={item.path}
                className={({ isActive }) =>
                  `nav-link ${isActive ? 'active' : ''}`
                }
              >
                <item.icon className="w-5 h-5" />
                <span>{item.label}</span>
              </NavLink>
            </li>
          ))}
        </ul>

        {/* Divider */}
        <div className="my-6 border-t border-dark-600" />

        {/* Secondary nav */}
        <ul className="space-y-2">
          <li>
            <NavLink to="/market-trends" className={({ isActive }) => `nav-link ${isActive ? 'active' : ''}`}>
              <TrendingUp className="w-5 h-5" />
              <span>Market Trends</span>
              <span className="ml-auto text-[10px] px-2 py-0.5 rounded-full bg-dark-500 text-gray-500">Soon</span>
            </NavLink>
          </li>
          <li>
            <NavLink to="/settings" className={({ isActive }) => `nav-link ${isActive ? 'active' : ''}`}>
              <Settings className="w-5 h-5" />
              <span>Settings</span>
              <span className="ml-auto text-[10px] px-2 py-0.5 rounded-full bg-dark-500 text-gray-500">Soon</span>
            </NavLink>
          </li>
          <li>
            <NavLink to="/help" className={({ isActive }) => `nav-link ${isActive ? 'active' : ''}`}>
              <HelpCircle className="w-5 h-5" />
              <span>Help</span>
              <span className="ml-auto text-[10px] px-2 py-0.5 rounded-full bg-dark-500 text-gray-500">Soon</span>
            </NavLink>
          </li>
        </ul>
      </nav>

      {/* Footer */}
      <div className="p-4 border-t border-dark-600">
        <div className="text-xs text-gray-600">
          <p>Powered by AI</p>
          <p className="mt-1">v1.0.0</p>
        </div>
      </div>
    </aside>
  );
};

export default Sidebar;
