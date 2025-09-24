import React, { useState } from 'react';
import { useApp } from '../context/AppContext';
import { Calendar, Users, MessageSquare, BarChart3, ArrowRight } from 'lucide-react';

function Home() {
  const { state, actions } = useApp();
  const [isSignUp, setIsSignUp] = useState(false);
  const [formData, setFormData] = useState({
    email: '',
    password: '',
    name: '',
    businessName: ''
  });

  const handleSubmit = (e) => {
    e.preventDefault();
    
    if (isSignUp) {
      // Sign up flow
      const user = {
        email: formData.email,
        name: formData.name,
        businessName: formData.businessName
      };
      actions.setCurrentUser(user);
      actions.setCurrentView('business-setup');
    } else {
      // Sign in flow - for demo, we'll just check if business exists
      const existingBusiness = state.businesses.find(b => 
        b.contactEmail === formData.email
      );
      
      if (existingBusiness) {
        actions.setCurrentUser({ email: formData.email, name: existingBusiness.name });
        actions.setSelectedBusiness(existingBusiness);
        actions.setCurrentView('dashboard');
      } else {
        alert('Business not found. Please sign up first.');
      }
    }
  };

  const features = [
    {
      icon: Calendar,
      title: 'Automated Reminders',
      description: 'Send SMS and email reminders to reduce no-shows'
    },
    {
      icon: Users,
      title: 'Online Booking',
      description: 'Embeddable widget for seamless appointment booking'
    },
    {
      icon: MessageSquare,
      title: 'Feedback Collection',
      description: 'Automated review requests after appointments'
    },
    {
      icon: BarChart3,
      title: 'Client History',
      description: 'Track appointments, notes, and preferences'
    }
  ];

  if (state.currentUser && state.businesses.length > 0) {
    return (
      <div className="max-w-4xl mx-auto">
        <div className="text-center mb-8">
          <h1 className="text-4xl font-bold text-text-primary mb-4">
            Welcome back, {state.currentUser.name}!
          </h1>
          <p className="text-xl text-text-secondary">
            Manage your appointments and grow your business
          </p>
        </div>

        <div className="grid md:grid-cols-2 gap-6 mb-8">
          <div className="card">
            <h3 className="text-xl font-semibold mb-4">Business Dashboard</h3>
            <p className="text-text-secondary mb-4">
              View appointments, manage services, and track your business
            </p>
            <button
              onClick={() => actions.setCurrentView('dashboard')}
              className="btn-primary flex items-center space-x-2"
            >
              <span>Open Dashboard</span>
              <ArrowRight size={16} />
            </button>
          </div>

          <div className="card">
            <h3 className="text-xl font-semibold mb-4">Booking Interface</h3>
            <p className="text-text-secondary mb-4">
              See how clients will book appointments with your business
            </p>
            <button
              onClick={() => actions.setCurrentView('booking')}
              className="btn-secondary flex items-center space-x-2"
            >
              <span>View Booking Page</span>
              <ArrowRight size={16} />
            </button>
          </div>
        </div>
      </div>
    );
  }

  return (
    <div className="max-w-4xl mx-auto">
      {/* Hero Section */}
      <div className="text-center mb-12">
        <h1 className="text-4xl md:text-6xl font-bold text-text-primary mb-4">
          Effortless Booking & Reminders
        </h1>
        <p className="text-xl text-text-secondary mb-8 max-w-2xl mx-auto">
          Help your local business reduce no-shows, streamline bookings, and build stronger client relationships.
        </p>
      </div>

      {/* Features */}
      <div className="grid sm:grid-cols-2 lg:grid-cols-4 gap-6 mb-12">
        {features.map((feature, index) => (
          <div key={index} className="card text-center">
            <feature.icon className="h-12 w-12 text-primary mx-auto mb-4" />
            <h3 className="font-semibold mb-2">{feature.title}</h3>
            <p className="text-sm text-text-secondary">{feature.description}</p>
          </div>
        ))}
      </div>

      {/* Auth Section */}
      <div className="max-w-md mx-auto card">
        <div className="text-center mb-6">
          <h2 className="text-2xl font-semibold mb-2">
            {isSignUp ? 'Get Started' : 'Welcome Back'}
          </h2>
          <p className="text-text-secondary">
            {isSignUp ? 'Create your business account' : 'Sign in to your account'}
          </p>
        </div>

        <form onSubmit={handleSubmit} className="space-y-4">
          {isSignUp && (
            <>
              <div>
                <label className="block text-sm font-medium mb-2">Your Name</label>
                <input
                  type="text"
                  required
                  className="input-field"
                  value={formData.name}
                  onChange={(e) => setFormData({...formData, name: e.target.value})}
                  placeholder="John Doe"
                />
              </div>
              <div>
                <label className="block text-sm font-medium mb-2">Business Name</label>
                <input
                  type="text"
                  required
                  className="input-field"
                  value={formData.businessName}
                  onChange={(e) => setFormData({...formData, businessName: e.target.value})}
                  placeholder="Your Business Name"
                />
              </div>
            </>
          )}
          
          <div>
            <label className="block text-sm font-medium mb-2">Email</label>
            <input
              type="email"
              required
              className="input-field"
              value={formData.email}
              onChange={(e) => setFormData({...formData, email: e.target.value})}
              placeholder="your@email.com"
            />
          </div>
          
          <div>
            <label className="block text-sm font-medium mb-2">Password</label>
            <input
              type="password"
              required
              className="input-field"
              value={formData.password}
              onChange={(e) => setFormData({...formData, password: e.target.value})}
              placeholder="••••••••"
            />
          </div>

          <button type="submit" className="btn-primary w-full">
            {isSignUp ? 'Create Account' : 'Sign In'}
          </button>
        </form>

        <div className="text-center mt-4">
          <button
            onClick={() => setIsSignUp(!isSignUp)}
            className="text-primary hover:underline text-sm"
          >
            {isSignUp ? 'Already have an account? Sign in' : "Don't have an account? Sign up"}
          </button>
        </div>
      </div>

      {/* Demo Section */}
      <div className="mt-12 text-center">
        <p className="text-text-secondary mb-4">Want to see it in action?</p>
        <div className="flex flex-col sm:flex-row gap-4 justify-center">
          <button
            onClick={() => actions.setCurrentView('booking')}
            className="btn-secondary"
          >
            View Demo Booking Page
          </button>
          <button
            onClick={() => actions.setCurrentView('client-view')}
            className="btn-secondary"
          >
            View Client Experience
          </button>
        </div>
      </div>
    </div>
  );
}

export default Home;