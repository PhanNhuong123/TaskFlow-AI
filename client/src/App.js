import React from 'react';
import { BrowserRouter as Router, Routes, Route } from 'react-router-dom';
import './App.css';
import Navigation from './components/Navigation';
import TabNavigation from './components/TabNavigation';
import IssueReportForm from './components/IssueReportForm';
import IssueList from './components/IssueList';
import Dashboard from './components/Dashboard';

function App() {
  return (
    <Router>
      <div className="App">
        <Navigation />
        <TabNavigation />
        <Routes>
          <Route path="/" element={<IssueReportForm />} />
          <Route path="/issues" element={<IssueList />} />
          <Route path="/dashboard" element={<Dashboard />} />
          <Route path="/ai-insights" element={<div className="p-8 text-center text-gray-600">AI Insights - Coming Soon</div>} />
          <Route path="/team" element={<div className="p-8 text-center text-gray-600">Team Management - Coming Soon</div>} />
          <Route path="/reports" element={<div className="p-8 text-center text-gray-600">Reports - Coming Soon</div>} />
          <Route path="/settings" element={<div className="p-8 text-center text-gray-600">Settings - Coming Soon</div>} />
        </Routes>
      </div>
    </Router>
  );
}

export default App;
