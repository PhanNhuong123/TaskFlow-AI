import React from 'react';
import { Link, useLocation } from 'react-router-dom';

function TabNavigation() {
  const location = useLocation();

  const tabs = [
    { path: '/dashboard', label: 'Dashboard', icon: '📊' },
    { path: '/issues', label: 'Vấn đề & Task', icon: '🐛' },
    { path: '/ai-insights', label: 'AI Insights', icon: '🧠' },
    { path: '/team', label: 'Đội nhóm', icon: '👥' },
    { path: '/reports', label: 'Báo cáo', icon: '📈' },
    { path: '/settings', label: 'Cài đặt', icon: '⚙️' }
  ];

  const isActive = (path) => {
    return location.pathname === path;
  };

  return (
    <div className="bg-gray-50 border-b border-gray-200">
      <div className="max-w-7xl mx-auto px-4">
        <div className="flex space-x-8">
          {tabs.map((tab) => (
            <Link
              key={tab.path}
              to={tab.path}
              className={`flex items-center space-x-2 py-4 px-1 border-b-2 transition-all duration-200 ${
                isActive(tab.path)
                  ? 'border-green-500 text-gray-900 bg-white'
                  : 'border-transparent text-gray-600 hover:text-gray-900 hover:bg-gray-100'
              }`}
            >
              <span className="text-lg">{tab.icon}</span>
              <span className={`font-medium ${isActive(tab.path) ? 'font-semibold' : ''}`}>
                {tab.label}
              </span>
            </Link>
          ))}
        </div>
      </div>
    </div>
  );
}

export default TabNavigation;
