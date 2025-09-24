import React, { useState } from 'react';
import { useApp } from '../context/AppContext';
import { Plus, Trash2, Clock, DollarSign } from 'lucide-react';

function BusinessSetup() {
  const { state, actions } = useApp();
  const [currentStep, setCurrentStep] = useState(1);
  const [businessData, setBusinessData] = useState({
    name: state.currentUser?.businessName || '',
    contactEmail: state.currentUser?.email || '',
    contactPhone: '',
    address: '',
    websiteUrl: '',
    timezone: 'America/New_York'
  });
  const [services, setServices] = useState([]);
  const [staff, setStaff] = useState([]);
  const [newService, setNewService] = useState({
    name: '',
    description: '',
    duration: 60,
    price: ''
  });
  const [newStaff, setNewStaff] = useState({
    name: '',
    email: '',
    phone: '',
    specialties: ''
  });

  const handleBusinessSubmit = (e) => {
    e.preventDefault();
    setCurrentStep(2);
  };

  const addService = (e) => {
    e.preventDefault();
    if (newService.name && newService.duration && newService.price) {
      setServices([...services, { ...newService, serviceId: Date.now().toString() }]);
      setNewService({ name: '', description: '', duration: 60, price: '' });
    }
  };

  const removeService = (serviceId) => {
    setServices(services.filter(s => s.serviceId !== serviceId));
  };

  const addStaff = (e) => {
    e.preventDefault();
    if (newStaff.name && newStaff.email) {
      setStaff([...staff, { ...newStaff, staffId: Date.now().toString() }]);
      setNewStaff({ name: '', email: '', phone: '', specialties: '' });
    }
  };

  const removeStaff = (staffId) => {
    setStaff(staff.filter(s => s.staffId !== staffId));
  };

  const completeSetup = () => {
    // Create business
    const business = actions.addBusiness(businessData);
    
    // Add services
    services.forEach(service => {
      actions.addService({ ...service, businessId: business.businessId });
    });
    
    // Add staff
    staff.forEach(staffMember => {
      actions.addStaff({ ...staffMember, businessId: business.businessId });
    });

    actions.setSelectedBusiness(business);
    actions.setCurrentView('dashboard');
  };

  const steps = [
    { number: 1, title: 'Business Details', active: currentStep >= 1 },
    { number: 2, title: 'Services & Staff', active: currentStep >= 2 },
    { number: 3, title: 'Complete Setup', active: currentStep >= 3 }
  ];

  return (
    <div className="max-w-2xl mx-auto">
      {/* Progress Steps */}
      <div className="flex items-center justify-center mb-8">
        {steps.map((step, index) => (
          <React.Fragment key={step.number}>
            <div className={`flex items-center justify-center w-10 h-10 rounded-full border-2 ${
              step.active ? 'bg-primary text-white border-primary' : 'bg-white text-text-secondary border-gray-300'
            }`}>
              {step.number}
            </div>
            {index < steps.length - 1 && (
              <div className={`w-16 h-1 mx-2 ${
                currentStep > step.number ? 'bg-primary' : 'bg-gray-300'
              }`} />
            )}
          </React.Fragment>
        ))}
      </div>

      <div className="card">
        {currentStep === 1 && (
          <div>
            <h2 className="text-2xl font-semibold mb-6">Business Information</h2>
            <form onSubmit={handleBusinessSubmit} className="space-y-4">
              <div>
                <label className="block text-sm font-medium mb-2">Business Name *</label>
                <input
                  type="text"
                  required
                  className="input-field"
                  value={businessData.name}
                  onChange={(e) => setBusinessData({...businessData, name: e.target.value})}
                />
              </div>
              
              <div>
                <label className="block text-sm font-medium mb-2">Contact Email *</label>
                <input
                  type="email"
                  required
                  className="input-field"
                  value={businessData.contactEmail}
                  onChange={(e) => setBusinessData({...businessData, contactEmail: e.target.value})}
                />
              </div>
              
              <div>
                <label className="block text-sm font-medium mb-2">Phone Number</label>
                <input
                  type="tel"
                  className="input-field"
                  value={businessData.contactPhone}
                  onChange={(e) => setBusinessData({...businessData, contactPhone: e.target.value})}
                />
              </div>
              
              <div>
                <label className="block text-sm font-medium mb-2">Address</label>
                <input
                  type="text"
                  className="input-field"
                  value={businessData.address}
                  onChange={(e) => setBusinessData({...businessData, address: e.target.value})}
                />
              </div>
              
              <div>
                <label className="block text-sm font-medium mb-2">Website</label>
                <input
                  type="url"
                  className="input-field"
                  placeholder="https://yourbusiness.com"
                  value={businessData.websiteUrl}
                  onChange={(e) => setBusinessData({...businessData, websiteUrl: e.target.value})}
                />
              </div>
              
              <div>
                <label className="block text-sm font-medium mb-2">Timezone</label>
                <select
                  className="input-field"
                  value={businessData.timezone}
                  onChange={(e) => setBusinessData({...businessData, timezone: e.target.value})}
                >
                  <option value="America/New_York">Eastern Time</option>
                  <option value="America/Chicago">Central Time</option>
                  <option value="America/Denver">Mountain Time</option>
                  <option value="America/Los_Angeles">Pacific Time</option>
                </select>
              </div>

              <button type="submit" className="btn-primary w-full">
                Continue to Services & Staff
              </button>
            </form>
          </div>
        )}

        {currentStep === 2 && (
          <div>
            <h2 className="text-2xl font-semibold mb-6">Services & Staff</h2>
            
            {/* Services Section */}
            <div className="mb-8">
              <h3 className="text-lg font-medium mb-4">Services Offered</h3>
              
              <form onSubmit={addService} className="grid grid-cols-1 sm:grid-cols-2 gap-4 mb-4">
                <div>
                  <input
                    type="text"
                    placeholder="Service name"
                    className="input-field"
                    value={newService.name}
                    onChange={(e) => setNewService({...newService, name: e.target.value})}
                  />
                </div>
                <div>
                  <input
                    type="text"
                    placeholder="Description"
                    className="input-field"
                    value={newService.description}
                    onChange={(e) => setNewService({...newService, description: e.target.value})}
                  />
                </div>
                <div className="flex items-center space-x-2">
                  <Clock size={16} className="text-text-secondary" />
                  <input
                    type="number"
                    placeholder="Duration (minutes)"
                    className="input-field"
                    value={newService.duration}
                    onChange={(e) => setNewService({...newService, duration: parseInt(e.target.value)})}
                  />
                </div>
                <div className="flex items-center space-x-2">
                  <DollarSign size={16} className="text-text-secondary" />
                  <input
                    type="number"
                    placeholder="Price"
                    className="input-field"
                    value={newService.price}
                    onChange={(e) => setNewService({...newService, price: e.target.value})}
                  />
                </div>
                <button type="submit" className="btn-primary sm:col-span-2 flex items-center justify-center space-x-2">
                  <Plus size={16} />
                  <span>Add Service</span>
                </button>
              </form>

              {services.length > 0 && (
                <div className="space-y-2">
                  {services.map(service => (
                    <div key={service.serviceId} className="flex items-center justify-between p-3 bg-surface rounded-lg">
                      <div>
                        <span className="font-medium">{service.name}</span>
                        <span className="text-text-secondary ml-2">
                          {service.duration}min • ${service.price}
                        </span>
                      </div>
                      <button
                        onClick={() => removeService(service.serviceId)}
                        className="text-red-500 hover:text-red-700"
                      >
                        <Trash2 size={16} />
                      </button>
                    </div>
                  ))}
                </div>
              )}
            </div>

            {/* Staff Section */}
            <div className="mb-8">
              <h3 className="text-lg font-medium mb-4">Staff Members (Optional)</h3>
              
              <form onSubmit={addStaff} className="grid grid-cols-1 sm:grid-cols-2 gap-4 mb-4">
                <div>
                  <input
                    type="text"
                    placeholder="Staff name"
                    className="input-field"
                    value={newStaff.name}
                    onChange={(e) => setNewStaff({...newStaff, name: e.target.value})}
                  />
                </div>
                <div>
                  <input
                    type="email"
                    placeholder="Email"
                    className="input-field"
                    value={newStaff.email}
                    onChange={(e) => setNewStaff({...newStaff, email: e.target.value})}
                  />
                </div>
                <div>
                  <input
                    type="tel"
                    placeholder="Phone"
                    className="input-field"
                    value={newStaff.phone}
                    onChange={(e) => setNewStaff({...newStaff, phone: e.target.value})}
                  />
                </div>
                <div>
                  <input
                    type="text"
                    placeholder="Specialties"
                    className="input-field"
                    value={newStaff.specialties}
                    onChange={(e) => setNewStaff({...newStaff, specialties: e.target.value})}
                  />
                </div>
                <button type="submit" className="btn-primary sm:col-span-2 flex items-center justify-center space-x-2">
                  <Plus size={16} />
                  <span>Add Staff Member</span>
                </button>
              </form>

              {staff.length > 0 && (
                <div className="space-y-2">
                  {staff.map(member => (
                    <div key={member.staffId} className="flex items-center justify-between p-3 bg-surface rounded-lg">
                      <div>
                        <span className="font-medium">{member.name}</span>
                        <span className="text-text-secondary ml-2">{member.email}</span>
                      </div>
                      <button
                        onClick={() => removeStaff(member.staffId)}
                        className="text-red-500 hover:text-red-700"
                      >
                        <Trash2 size={16} />
                      </button>
                    </div>
                  ))}
                </div>
              )}
            </div>

            <div className="flex space-x-4">
              <button
                onClick={() => setCurrentStep(1)}
                className="btn-secondary flex-1"
              >
                Back
              </button>
              <button
                onClick={() => setCurrentStep(3)}
                className="btn-primary flex-1"
                disabled={services.length === 0}
              >
                Continue
              </button>
            </div>
          </div>
        )}

        {currentStep === 3 && (
          <div className="text-center">
            <h2 className="text-2xl font-semibold mb-6">Setup Complete!</h2>
            <div className="mb-6">
              <div className="w-16 h-16 bg-accent rounded-full flex items-center justify-center mx-auto mb-4">
                <svg className="w-8 h-8 text-white" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M5 13l4 4L19 7" />
                </svg>
              </div>
              <p className="text-text-secondary">
                Your business profile is ready! You can now start accepting appointments and managing your schedule.
              </p>
            </div>
            
            <div className="bg-surface p-4 rounded-lg mb-6 text-left">
              <h4 className="font-medium mb-2">What's Next:</h4>
              <ul className="text-sm text-text-secondary space-y-1">
                <li>• Access your business dashboard</li>
                <li>• Set up your booking widget</li>
                <li>• Configure reminder settings</li>
                <li>• Start accepting appointments</li>
              </ul>
            </div>

            <button
              onClick={completeSetup}
              className="btn-primary w-full"
            >
              Go to Dashboard
            </button>
          </div>
        )}
      </div>
    </div>
  );
}

export default BusinessSetup;