import React, { useState } from 'react';
import Notes from './components/Notes';
import Compass from './components/Compass';
import Calculator from './components/Calculator';
import CurrencyConverter from './components/CurrencyConverter';
import { NoteIcon } from './components/icons/NoteIcon';
import { CompassIcon } from './components/icons/CompassIcon';
import { CalculatorIcon } from './components/icons/CalculatorIcon';
import { CurrencyIcon } from './components/icons/CurrencyIcon';
import { AppTab } from './types';

const App: React.FC = () => {
  const [activeTab, setActiveTab] = useState<AppTab>(AppTab.Notes);

  const renderContent = () => {
    switch (activeTab) {
      case AppTab.Notes:
        return <Notes />;
      case AppTab.Compass:
        return <Compass />;
      case AppTab.Calculator:
        return <Calculator />;
      case AppTab.Currency:
        return <CurrencyConverter />;
      default:
        return <Notes />;
    }
  };

  const NavItem: React.FC<{ tab: AppTab; icon: React.ReactNode; label: string }> = ({ tab, icon, label }) => (
    <button
      onClick={() => setActiveTab(tab)}
      className={`flex flex-col items-center justify-center w-full pt-2 pb-1 transition-colors duration-200 ${
        activeTab === tab ? 'text-accent' : 'text-text-secondary hover:text-text-primary'
      }`}
    >
      {icon}
      <span className="text-xs mt-1">{label}</span>
    </button>
  );

  return (
    <div className="flex flex-col h-screen w-screen bg-primary font-sans">
      <header className="bg-secondary p-4 text-center shadow-md">
        <h1 className="text-2xl font-bold tracking-wider text-text-primary">WeNote</h1>
      </header>
      
      <main className="flex-1 overflow-y-auto p-4 md:p-6">
        {renderContent()}
      </main>

      <footer className="sticky bottom-0 left-0 right-0 bg-secondary border-t border-gray-700 shadow-lg">
        <nav className="flex justify-around items-center h-16">
          <NavItem tab={AppTab.Notes} icon={<NoteIcon />} label="Notes" />
          <NavItem tab={AppTab.Compass} icon={<CompassIcon />} label="Compass" />
          <NavItem tab={AppTab.Calculator} icon={<CalculatorIcon />} label="Calculator" />
          <NavItem tab={AppTab.Currency} icon={<CurrencyIcon />} label="Currency" />
        </nav>
      </footer>
    </div>
  );
};

export default App;
