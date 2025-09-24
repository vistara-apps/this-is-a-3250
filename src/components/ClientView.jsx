import React, { useState } from 'react';
import { useApp } from '../context/AppContext';
import { Calendar, Clock, Star, MessageSquare, User } from 'lucide-react';
import { format, parseISO, isFuture, isPast } from 'date-fns';

function ClientView() {
  const { state, actions } = useApp();
  const [clientEmail, setClientEmail] = useState('');
  const [selectedClient, setSelectedClient] = useState(null);
  const [feedbackForm, setFeedbackForm] = useState({
    appointmentId: '',
    rating: 5,
    comments: '',
    isVisible: false
  });

  // Find client and their appointments
  const handleClientLookup = (e) => {
    e.preventDefault();
    const client = state.clients.find(c => c.email === clientEmail);
    if (client) {
      setSelectedClient(client);
    } else {
      alert('No appointments found for this email address.');
    }
  };

  const clientAppointments = selectedClient 
    ? actions.getClientAppointments(selectedClient.clientId).sort((a, b) => 
        new Date(b.startTime) - new Date(a.startTime)
      )
    : [];

  const upcomingAppointments = clientAppointments.filter(apt => 
    isFuture(parseISO(apt.startTime))
  );

  const pastAppointments = clientAppointments.filter(apt => 
    isPast(parseISO(apt.startTime))
  );

  // Get service and business info for appointments
  const getAppointmentDetails = (appointment) => {
    const service = state.services.find(s => s.serviceId === appointment.serviceId);
    const business = state.businesses.find(b => b.businessId === appointment.businessId);
    return { service, business };
  };

  const handleFeedbackSubmit = (e) => {
    e.preventDefault();
    
    // In a real app, this would send feedback to the business
    console.log('Feedback submitted:', feedbackForm);
    
    // Update appointment with feedback
    const appointment = clientAppointments.find(a => a.appointmentId === feedbackForm.appointmentId);
    if (appointment) {
      actions.updateAppointment({
        ...appointment,
        feedback: {
          rating: feedbackForm.rating,
          comments: feedbackForm.comments,
          submittedAt: new Date().toISOString()
        }
      });
    }

    setFeedbackForm({
      appointmentId: '',
      rating: 5,
      comments: '',
      isVisible: false
    });

    alert('Thank you for your feedback!');
  };

  const showFeedbackForm = (appointmentId) => {
    setFeedbackForm({
      appointmentId,
      rating: 5,
      comments: '',
      isVisible: true
    });
  };

  return (
    <div className="max-w-2xl mx-auto">
      <div className="text-center mb-8">
        <h1 className="text-3xl font-bold text-text-primary mb-2">My Appointments</h1>
        <p className="text-text-secondary">View and manage your bookings</p>
      </div>

      {!selectedClient ? (
        <div className="card">
          <h3 className="text-lg font-semibold mb-4">Find Your Appointments</h3>
          <form onSubmit={handleClientLookup} className="space-y-4">
            <div>
              <label className="block text-sm font-medium mb-2">Email Address</label>
              <input
                type="email"
                required
                className="input-field"
                value={clientEmail}
                onChange={(e) => setClientEmail(e.target.value)}
                placeholder="Enter the email you used for booking"
              />
            </div>
            <button type="submit" className="btn-primary w-full">
              View My Appointments
            </button>
          </form>
          
          <div className="mt-6 text-center">
            <p className="text-sm text-text-secondary mb-2">Demo: Try one of these emails:</p>
            <div className="space-y-1">
              <button
                onClick={() => setClientEmail('john.doe@email.com')}
                className="text-primary hover:underline text-sm block mx-auto"
              >
                john.doe@email.com
              </button>
              <button
                onClick={() => setClientEmail('jane.smith@email.com')}
                className="text-primary hover:underline text-sm block mx-auto"
              >
                jane.smith@email.com
              </button>
            </div>
          </div>
        </div>
      ) : (
        <div className="space-y-6">
          {/* Client Header */}
          <div className="card">
            <div className="flex items-center justify-between">
              <div className="flex items-center space-x-3">
                <div className="w-12 h-12 bg-primary rounded-full flex items-center justify-center">
                  <User className="w-6 h-6 text-white" />
                </div>
                <div>
                  <h2 className="text-xl font-semibold">{selectedClient.name}</h2>
                  <p className="text-text-secondary">{selectedClient.email}</p>
                </div>
              </div>
              <button
                onClick={() => {
                  setSelectedClient(null);
                  setClientEmail('');
                }}
                className="btn-secondary"
              >
                Sign Out
              </button>
            </div>
          </div>

          {/* Upcoming Appointments */}
          {upcomingAppointments.length > 0 && (
            <div className="card">
              <h3 className="text-lg font-semibold mb-4 flex items-center space-x-2">
                <Calendar className="h-5 w-5" />
                <span>Upcoming Appointments</span>
              </h3>
              <div className="space-y-3">
                {upcomingAppointments.map(appointment => {
                  const { service, business } = getAppointmentDetails(appointment);
                  return (
                    <div key={appointment.appointmentId} className="p-4 border rounded-lg">
                      <div className="flex items-start justify-between">
                        <div className="flex-1">
                          <h4 className="font-medium">{service?.name}</h4>
                          <p className="text-sm text-text-secondary">{business?.name}</p>
                          <div className="flex items-center space-x-4 mt-2 text-sm text-text-secondary">
                            <span className="flex items-center space-x-1">
                              <Calendar size={14} />
                              <span>{format(parseISO(appointment.startTime), 'EEEE, MMM d, yyyy')}</span>
                            </span>
                            <span className="flex items-center space-x-1">
                              <Clock size={14} />
                              <span>{format(parseISO(appointment.startTime), 'h:mm a')}</span>
                            </span>
                          </div>
                          {appointment.notes && (
                            <p className="text-sm text-text-secondary mt-2">
                              <strong>Notes:</strong> {appointment.notes}
                            </p>
                          )}
                        </div>
                        <span className={`px-2 py-1 rounded text-xs font-medium ${
                          appointment.status === 'scheduled' ? 'bg-primary text-white' :
                          appointment.status === 'completed' ? 'bg-accent text-white' :
                          'bg-gray-200 text-gray-700'
                        }`}>
                          {appointment.status}
                        </span>
                      </div>
                    </div>
                  );
                })}
              </div>
            </div>
          )}

          {/* Past Appointments */}
          {pastAppointments.length > 0 && (
            <div className="card">
              <h3 className="text-lg font-semibold mb-4">Appointment History</h3>
              <div className="space-y-3">
                {pastAppointments.map(appointment => {
                  const { service, business } = getAppointmentDetails(appointment);
                  const hasFeedback = appointment.feedback;
                  
                  return (
                    <div key={appointment.appointmentId} className="p-4 border rounded-lg">
                      <div className="flex items-start justify-between">
                        <div className="flex-1">
                          <h4 className="font-medium">{service?.name}</h4>
                          <p className="text-sm text-text-secondary">{business?.name}</p>
                          <div className="flex items-center space-x-4 mt-2 text-sm text-text-secondary">
                            <span className="flex items-center space-x-1">
                              <Calendar size={14} />
                              <span>{format(parseISO(appointment.startTime), 'MMM d, yyyy')}</span>
                            </span>
                            <span className="flex items-center space-x-1">
                              <Clock size={14} />
                              <span>{format(parseISO(appointment.startTime), 'h:mm a')}</span>
                            </span>
                          </div>
                          
                          {hasFeedback && (
                            <div className="mt-3 p-2 bg-yellow-50 rounded">
                              <div className="flex items-center space-x-1">
                                {[...Array(5)].map((_, i) => (
                                  <Star
                                    key={i}
                                    size={14}
                                    className={i < appointment.feedback.rating ? 'text-yellow-400 fill-current' : 'text-gray-300'}
                                  />
                                ))}
                                <span className="text-sm text-text-secondary ml-2">Your rating</span>
                              </div>
                              {appointment.feedback.comments && (
                                <p className="text-sm text-text-secondary mt-1">
                                  "{appointment.feedback.comments}"
                                </p>
                              )}
                            </div>
                          )}
                        </div>
                        
                        <div className="flex flex-col items-end space-y-2">
                          <span className="px-2 py-1 rounded text-xs font-medium bg-gray-200 text-gray-700">
                            completed
                          </span>
                          {!hasFeedback && (
                            <button
                              onClick={() => showFeedbackForm(appointment.appointmentId)}
                              className="text-primary hover:underline text-sm flex items-center space-x-1"
                            >
                              <MessageSquare size={14} />
                              <span>Leave Feedback</span>
                            </button>
                          )}
                        </div>
                      </div>
                    </div>
                  );
                })}
              </div>
            </div>
          )}

          {/* Empty State */}
          {clientAppointments.length === 0 && (
            <div className="card text-center py-8">
              <Calendar className="h-12 w-12 text-text-secondary mx-auto mb-4" />
              <h3 className="text-lg font-medium mb-2">No Appointments Found</h3>
              <p className="text-text-secondary mb-4">
                You don't have any appointments scheduled yet.
              </p>
              <button
                onClick={() => actions.setCurrentView('booking')}
                className="btn-primary"
              >
                Book Your First Appointment
              </button>
            </div>
          )}

          {/* Feedback Form Modal */}
          {feedbackForm.isVisible && (
            <div className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center p-4 z-50">
              <div className="bg-white rounded-lg p-6 w-full max-w-md">
                <h3 className="text-lg font-semibold mb-4">Leave Feedback</h3>
                <form onSubmit={handleFeedbackSubmit} className="space-y-4">
                  <div>
                    <label className="block text-sm font-medium mb-2">Rating</label>
                    <div className="flex items-center space-x-1">
                      {[1, 2, 3, 4, 5].map(rating => (
                        <button
                          key={rating}
                          type="button"
                          onClick={() => setFeedbackForm({...feedbackForm, rating})}
                          className="p-1"
                        >
                          <Star
                            size={20}
                            className={rating <= feedbackForm.rating ? 'text-yellow-400 fill-current' : 'text-gray-300'}
                          />
                        </button>
                      ))}
                    </div>
                  </div>
                  
                  <div>
                    <label className="block text-sm font-medium mb-2">Comments (Optional)</label>
                    <textarea
                      className="input-field"
                      rows={3}
                      value={feedbackForm.comments}
                      onChange={(e) => setFeedbackForm({...feedbackForm, comments: e.target.value})}
                      placeholder="Share your experience..."
                    />
                  </div>

                  <div className="flex space-x-3">
                    <button
                      type="button"
                      onClick={() => setFeedbackForm({...feedbackForm, isVisible: false})}
                      className="btn-secondary flex-1"
                    >
                      Cancel
                    </button>
                    <button type="submit" className="btn-primary flex-1">
                      Submit Feedback
                    </button>
                  </div>
                </form>
              </div>
            </div>
          )}
        </div>
      )}
    </div>
  );
}

export default ClientView;