import React from 'react';
import { useApp } from '../context/AppContext';
import { Calendar, ArrowLeft } from 'lucide-react';

function Header() {
  const { state, actions } = useApp();

  const handleBack = () => {
    if (state.currentView === 'booking' || state.currentView === 'client-view') {
      actions.setCurrentView('home');
    } else if (state.currentView === 'dashboard' || state.currentView === 'business-setup') {
      actions.setCurrentView('home');
    }
  };

  const showBackButton = state.currentView !== 'home';

  return (
    <header className="bg-white shadow-sm border-b">
      <div className="max-w-6xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="flex items-center justify-between h-16">
          <div className="flex items-center space-x-4">
            {showBackButton && (
              <button
                onClick={handleBack}
                className="p-2 hover:bg-gray-100 rounded-lg transition-colors"
              >
                <ArrowLeft size={20} />
              </button>
            )}
            <div className="flex items-center space-x-2">
              <Calendar className="h-8 w-8 text-primary" />
              <h1 className="text-xl font-bold text-text-primary">AppointEase</h1>
            </div>
          </div>
          
          {state.currentUser && (
            <div className="flex items-center space-x-4">
              <span className="text-sm text-text-secondary">
                {state.currentUser.name || state.currentUser.email}
              </span>
              <button
                onClick={() => {
                  actions.setCurrentUser(null);
                  actions.setCurrentView('home');
                }}
                className="text-sm text-text-secondary hover:text-text-primary"
              >
                Sign Out
              </button>
            </div>
          )}
        </div>
      </div>
    </header>
  );
}

export default Header;