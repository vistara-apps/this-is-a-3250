import React, { useState } from 'react';
import { useApp } from '../context/AppContext';
import { Calendar, Users, MessageSquare, Settings, Plus, Clock, Phone, Mail } from 'lucide-react';
import { format, isToday, isTomorrow, parseISO } from 'date-fns';

function Dashboard() {
  const { state, actions } = useApp();
  const [activeTab, setActiveTab] = useState('overview');
  
  const business = state.selectedBusiness || state.businesses[0];
  const businessServices = actions.getBusinessServices(business?.businessId);
  const businessStaff = actions.getBusinessStaff(business?.businessId);
  const businessClients = actions.getBusinessClients(business?.businessId);
  const businessAppointments = actions.getBusinessAppointments(business?.businessId);

  const todayAppointments = businessAppointments.filter(apt => 
    isToday(parseISO(apt.startTime))
  );

  const upcomingAppointments = businessAppointments.filter(apt => 
    new Date(apt.startTime) > new Date()
  ).sort((a, b) => new Date(a.startTime) - new Date(b.startTime));

  const stats = [
    {
      title: 'Today\'s Appointments',
      value: todayAppointments.length,
      icon: Calendar,
      color: 'text-primary'
    },
    {
      title: 'Total Clients',
      value: businessClients.length,
      icon: Users,
      color: 'text-accent'
    },
    {
      title: 'Services',
      value: businessServices.length,
      icon: Settings,
      color: 'text-purple-500'
    },
    {
      title: 'Staff Members',
      value: businessStaff.length,
      icon: Users,
      color: 'text-orange-500'
    }
  ];

  const tabs = [
    { id: 'overview', label: 'Overview' },
    { id: 'appointments', label: 'Appointments' },
    { id: 'clients', label: 'Clients' },
    { id: 'services', label: 'Services' },
    { id: 'settings', label: 'Settings' }
  ];

  const getClientName = (clientId) => {
    const client = businessClients.find(c => c.clientId === clientId);
    return client ? client.name : 'Unknown Client';
  };

  const getServiceName = (serviceId) => {
    const service = businessServices.find(s => s.serviceId === serviceId);
    return service ? service.name : 'Unknown Service';
  };

  const formatAppointmentTime = (startTime) => {
    const date = parseISO(startTime);
    if (isToday(date)) return `Today at ${format(date, 'h:mm a')}`;
    if (isTomorrow(date)) return `Tomorrow at ${format(date, 'h:mm a')}`;
    return format(date, 'MMM d at h:mm a');
  };

  if (!business) {
    return (
      <div className="text-center py-12">
        <p className="text-text-secondary">No business found. Please complete your setup first.</p>
        <button
          onClick={() => actions.setCurrentView('business-setup')}
          className="btn-primary mt-4"
        >
          Complete Setup
        </button>
      </div>
    );
  }

  return (
    <div className="max-w-6xl mx-auto">
      <div className="mb-8">
        <h1 className="text-3xl font-bold text-text-primary mb-2">
          {business.name} Dashboard
        </h1>
        <p className="text-text-secondary">
          Manage your appointments and grow your business
        </p>
      </div>

      {/* Tabs */}
      <div className="flex space-x-1 mb-6 bg-white p-1 rounded-lg shadow-sm">
        {tabs.map(tab => (
          <button
            key={tab.id}
            onClick={() => setActiveTab(tab.id)}
            className={`px-4 py-2 rounded-md text-sm font-medium transition-colors ${
              activeTab === tab.id
                ? 'bg-primary text-white'
                : 'text-text-secondary hover:text-text-primary'
            }`}
          >
            {tab.label}
          </button>
        ))}
      </div>

      {activeTab === 'overview' && (
        <div className="space-y-6">
          {/* Stats */}
          <div className="grid grid-cols-2 lg:grid-cols-4 gap-4">
            {stats.map((stat, index) => (
              <div key={index} className="card">
                <div className="flex items-center justify-between">
                  <div>
                    <p className="text-sm text-text-secondary">{stat.title}</p>
                    <p className="text-2xl font-bold">{stat.value}</p>
                  </div>
                  <stat.icon className={`h-8 w-8 ${stat.color}`} />
                </div>
              </div>
            ))}
          </div>

          {/* Quick Actions */}
          <div className="card">
            <h3 className="text-lg font-semibold mb-4">Quick Actions</h3>
            <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
              <button
                onClick={() => actions.setCurrentView('booking')}
                className="p-4 border rounded-lg hover:bg-gray-50 text-left"
              >
                <Calendar className="h-6 w-6 text-primary mb-2" />
                <h4 className="font-medium">View Booking Page</h4>
                <p className="text-sm text-text-secondary">See your public booking interface</p>
              </button>
              
              <button className="p-4 border rounded-lg hover:bg-gray-50 text-left">
                <MessageSquare className="h-6 w-6 text-accent mb-2" />
                <h4 className="font-medium">Send Reminders</h4>
                <p className="text-sm text-text-secondary">Send manual appointment reminders</p>
              </button>
              
              <button className="p-4 border rounded-lg hover:bg-gray-50 text-left">
                <Plus className="h-6 w-6 text-purple-500 mb-2" />
                <h4 className="font-medium">Add Appointment</h4>
                <p className="text-sm text-text-secondary">Manually book a new appointment</p>
              </button>
            </div>
          </div>

          {/* Today's Appointments */}
          <div className="card">
            <h3 className="text-lg font-semibold mb-4">Today's Schedule</h3>
            {todayAppointments.length > 0 ? (
              <div className="space-y-3">
                {todayAppointments.map(appointment => (
                  <div key={appointment.appointmentId} className="flex items-center justify-between p-3 bg-surface rounded-lg">
                    <div>
                      <p className="font-medium">{getClientName(appointment.clientId)}</p>
                      <p className="text-sm text-text-secondary">
                        {getServiceName(appointment.serviceId)} • {format(parseISO(appointment.startTime), 'h:mm a')}
                      </p>
                    </div>
                    <span className={`px-2 py-1 rounded text-xs font-medium ${
                      appointment.status === 'scheduled' ? 'bg-primary text-white' :
                      appointment.status === 'completed' ? 'bg-accent text-white' :
                      'bg-gray-200 text-gray-700'
                    }`}>
                      {appointment.status}
                    </span>
                  </div>
                ))}
              </div>
            ) : (
              <p className="text-text-secondary">No appointments scheduled for today</p>
            )}
          </div>
        </div>
      )}

      {activeTab === 'appointments' && (
        <div className="card">
          <div className="flex items-center justify-between mb-6">
            <h3 className="text-lg font-semibold">All Appointments</h3>
            <button className="btn-primary flex items-center space-x-2">
              <Plus size={16} />
              <span>New Appointment</span>
            </button>
          </div>
          
          {upcomingAppointments.length > 0 ? (
            <div className="space-y-3">
              {upcomingAppointments.map(appointment => (
                <div key={appointment.appointmentId} className="flex items-center justify-between p-4 border rounded-lg">
                  <div className="flex-1">
                    <div className="flex items-center space-x-4">
                      <div>
                        <p className="font-medium">{getClientName(appointment.clientId)}</p>
                        <p className="text-sm text-text-secondary">{getServiceName(appointment.serviceId)}</p>
                      </div>
                      <div className="text-sm text-text-secondary">
                        <p className="flex items-center space-x-1">
                          <Clock size={14} />
                          <span>{formatAppointmentTime(appointment.startTime)}</span>
                        </p>
                      </div>
                    </div>
                  </div>
                  
                  <div className="flex items-center space-x-2">
                    <span className={`px-2 py-1 rounded text-xs font-medium ${
                      appointment.status === 'scheduled' ? 'bg-primary text-white' :
                      appointment.status === 'completed' ? 'bg-accent text-white' :
                      'bg-gray-200 text-gray-700'
                    }`}>
                      {appointment.status}
                    </span>
                    
                    <button className="text-text-secondary hover:text-text-primary">
                      <MessageSquare size={16} />
                    </button>
                  </div>
                </div>
              ))}
            </div>
          ) : (
            <p className="text-text-secondary text-center py-8">No upcoming appointments</p>
          )}
        </div>
      )}

      {activeTab === 'clients' && (
        <div className="card">
          <div className="flex items-center justify-between mb-6">
            <h3 className="text-lg font-semibold">Client Directory</h3>
            <button className="btn-primary flex items-center space-x-2">
              <Plus size={16} />
              <span>Add Client</span>
            </button>
          </div>
          
          {businessClients.length > 0 ? (
            <div className="grid gap-4">
              {businessClients.map(client => {
                const clientAppointments = actions.getClientAppointments(client.clientId);
                return (
                  <div key={client.clientId} className="p-4 border rounded-lg">
                    <div className="flex items-start justify-between">
                      <div>
                        <h4 className="font-medium">{client.name}</h4>
                        <div className="text-sm text-text-secondary space-y-1 mt-1">
                          {client.email && (
                            <p className="flex items-center space-x-2">
                              <Mail size={14} />
                              <span>{client.email}</span>
                            </p>
                          )}
                          {client.phone && (
                            <p className="flex items-center space-x-2">
                              <Phone size={14} />
                              <span>{client.phone}</span>
                            </p>
                          )}
                        </div>
                        {client.notes && (
                          <p className="text-sm text-text-secondary mt-2">{client.notes}</p>
                        )}
                      </div>
                      <div className="text-right">
                        <p className="text-sm text-text-secondary">
                          {clientAppointments.length} appointment{clientAppointments.length !== 1 ? 's' : ''}
                        </p>
                      </div>
                    </div>
                  </div>
                );
              })}
            </div>
          ) : (
            <p className="text-text-secondary text-center py-8">No clients yet</p>
          )}
        </div>
      )}

      {activeTab === 'services' && (
        <div className="card">
          <div className="flex items-center justify-between mb-6">
            <h3 className="text-lg font-semibold">Services Offered</h3>
            <button className="btn-primary flex items-center space-x-2">
              <Plus size={16} />
              <span>Add Service</span>
            </button>
          </div>
          
          {businessServices.length > 0 ? (
            <div className="grid gap-4">
              {businessServices.map(service => (
                <div key={service.serviceId} className="p-4 border rounded-lg">
                  <div className="flex items-start justify-between">
                    <div>
                      <h4 className="font-medium">{service.name}</h4>
                      {service.description && (
                        <p className="text-sm text-text-secondary mt-1">{service.description}</p>
                      )}
                      <div className="flex items-center space-x-4 mt-2 text-sm text-text-secondary">
                        <span className="flex items-center space-x-1">
                          <Clock size={14} />
                          <span>{service.duration} minutes</span>
                        </span>
                        <span>${service.price}</span>
                      </div>
                    </div>
                    <button className="text-text-secondary hover:text-text-primary">
                      <Settings size={16} />
                    </button>
                  </div>
                </div>
              ))}
            </div>
          ) : (
            <p className="text-text-secondary text-center py-8">No services configured</p>
          )}
        </div>
      )}

      {activeTab === 'settings' && (
        <div className="space-y-6">
          <div className="card">
            <h3 className="text-lg font-semibold mb-4">Business Information</h3>
            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
              <div>
                <label className="block text-sm font-medium mb-2">Business Name</label>
                <input
                  type="text"
                  className="input-field"
                  value={business.name}
                  readOnly
                />
              </div>
              <div>
                <label className="block text-sm font-medium mb-2">Contact Email</label>
                <input
                  type="email"
                  className="input-field"
                  value={business.contactEmail}
                  readOnly
                />
              </div>
              <div>
                <label className="block text-sm font-medium mb-2">Phone</label>
                <input
                  type="tel"
                  className="input-field"
                  value={business.contactPhone || ''}
                  readOnly
                />
              </div>
              <div>
                <label className="block text-sm font-medium mb-2">Timezone</label>
                <input
                  type="text"
                  className="input-field"
                  value={business.timezone}
                  readOnly
                />
              </div>
            </div>
            <button className="btn-primary mt-4">Update Information</button>
          </div>

          <div className="card">
            <h3 className="text-lg font-semibold mb-4">Reminder Settings</h3>
            <div className="space-y-4">
              <div>
                <label className="flex items-center space-x-2">
                  <input type="checkbox" className="rounded" defaultChecked />
                  <span>Send email reminders</span>
                </label>
              </div>
              <div>
                <label className="flex items-center space-x-2">
                  <input type="checkbox" className="rounded" defaultChecked />
                  <span>Send SMS reminders</span>
                </label>
              </div>
              <div>
                <label className="block text-sm font-medium mb-2">Reminder timing</label>
                <select className="input-field">
                  <option value="24">24 hours before</option>
                  <option value="12">12 hours before</option>
                  <option value="2">2 hours before</option>
                  <option value="1">1 hour before</option>
                </select>
              </div>
            </div>
            <button className="btn-primary mt-4">Save Settings</button>
          </div>

          <div className="card">
            <h3 className="text-lg font-semibold mb-4">Booking Widget</h3>
            <p className="text-text-secondary mb-4">
              Embed this code on your website to allow clients to book appointments directly.
            </p>
            <div className="bg-gray-100 p-3 rounded-lg text-sm font-mono">
              {`<iframe src="${window.location.origin}/#/booking/${business.businessId}" width="100%" height="600px"></iframe>`}
            </div>
            <button className="btn-secondary mt-4">Copy Code</button>
          </div>
        </div>
      )}
    </div>
  );
}

export default Dashboard;