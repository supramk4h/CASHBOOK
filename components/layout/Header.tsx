
import React from 'react';
import { Bars3Icon, SunIcon, MoonIcon } from '@heroicons/react/24/outline';
import { BanknotesIcon } from '@heroicons/react/24/solid';

interface HeaderProps {
  onMenuClick: () => void;
  theme: string;
  toggleTheme: () => void;
}

const Header: React.FC<HeaderProps> = ({ onMenuClick, theme, toggleTheme }) => {
  return (
    <header className="flex justify-between items-center p-4 bg-white dark:bg-gray-800 border-b border-gray-200 dark:border-gray-700 md:hidden">
      <div className="flex items-center">
        <button onClick={onMenuClick} className="p-2 mr-2 rounded-md hover:bg-gray-200 dark:hover:bg-gray-700">
          <Bars3Icon className="w-6 h-6" />
        </button>
        <div className="flex items-center">
            <BanknotesIcon className="w-7 h-7 text-primary-600" />
            <h1 className="ml-2 text-xl font-bold">Cashbook</h1>
        </div>
      </div>
      <button onClick={toggleTheme} className="p-2 rounded-md hover:bg-gray-200 dark:hover:bg-gray-700">
        {theme === 'light' ? <MoonIcon className="w-6 h-6" /> : <SunIcon className="w-6 h-6" />}
      </button>
    </header>
  );
};

export default Header;
