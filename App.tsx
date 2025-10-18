import React, { useState, useEffect } from 'react';
import { HashRouter, Routes, Route } from 'react-router-dom';
import { AppProvider } from './contexts/AppContext.tsx';
import Sidebar from './components/layout/Sidebar.tsx';
import Header from './components/layout/Header.tsx';
import Dashboard from './components/dashboard/Dashboard.tsx';
import Accounts from './components/accounts/Accounts.tsx';
import Vouchers from './components/vouchers/Vouchers.tsx';
import VoucherEditor from './components/vouchers/VoucherEditor.tsx';
import Reports from './components/reports/Reports.tsx';
import Settings from './components/settings/Settings.tsx';

function App() {
  const [isSidebarOpen, setSidebarOpen] = useState(false);
  const [theme, setTheme] = useState(localStorage.getItem('theme') || 'light');

  useEffect(() => {
    if (theme === 'dark') {
      document.documentElement.classList.add('dark');
    } else {
      document.documentElement.classList.remove('dark');
    }
    localStorage.setItem('theme', theme);
  }, [theme]);

  const toggleTheme = () => {
    setTheme(prevTheme => (prevTheme === 'light' ? 'dark' : 'light'));
  };

  return (
    <AppProvider>
      <HashRouter>
        <div className="flex h-screen bg-gray-100 dark:bg-gray-900 text-gray-900 dark:text-gray-100">
          {/* Desktop Sidebar */}
          <div className="hidden md:flex flex-shrink-0">
            <Sidebar />
          </div>

          {/* Mobile Sidebar */}
          <div className={`fixed inset-0 z-30 transition-transform transform md:hidden ${isSidebarOpen ? 'translate-x-0' : '-translate-x-full'}`}>
              <div className="absolute inset-0 bg-black opacity-50" onClick={() => setSidebarOpen(false)}></div>
              <div className="relative w-64 h-full">
                  <Sidebar />
              </div>
          </div>

          <div className="flex-1 flex flex-col overflow-hidden">
            <Header onMenuClick={() => setSidebarOpen(true)} theme={theme} toggleTheme={toggleTheme} />
            <main className="flex-1 overflow-x-hidden overflow-y-auto p-4 md:p-6 lg:p-8">
              <Routes>
                <Route path="/" element={<Dashboard />} />
                <Route path="/accounts" element={<Accounts />} />
                <Route path="/vouchers" element={<Vouchers />} />
                <Route path="/vouchers/new" element={<VoucherEditor />} />
                <Route path="/vouchers/edit/:id" element={<VoucherEditor />} />
                <Route path="/reports" element={<Reports />} />
                <Route path="/settings" element={<Settings />} />
              </Routes>
            </main>
          </div>
        </div>
      </HashRouter>
    </AppProvider>
  );
}

export default App;