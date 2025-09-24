import React from 'react'
import { useApp } from './context/AppContext'
import Header from './components/Header'
import Home from './components/Home'
import BusinessSetup from './components/BusinessSetup'
import Dashboard from './components/Dashboard'
import BookingInterface from './components/BookingInterface'
import ClientView from './components/ClientView'

function App() {
  const { state } = useApp();

  const renderCurrentView = () => {
    switch (state.currentView) {
      case 'home':
        return <Home />;
      case 'business-setup':
        return <BusinessSetup />;
      case 'dashboard':
        return <Dashboard />;
      case 'booking':
        return <BookingInterface />;
      case 'client-view':
        return <ClientView />;
      default:
        return <Home />;
    }
  };

  return (
    <div className="min-h-screen bg-surface">
      <Header />
      <main className="max-w-6xl mx-auto px-4 sm:px-6 lg:px-8 py-6">
        {renderCurrentView()}
      </main>
    </div>
  );
}

export default App