import React, { useState } from 'react';
import { useApp } from '../context/AppContext';
import { Calendar, Clock, User, Mail, Phone, Check } from 'lucide-react';
import { format, addDays, startOfDay, addMinutes, isSameDay, parseISO } from 'date-fns';

function BookingInterface() {
  const { state, actions } = useApp();
  const [selectedBusiness, setSelectedBusiness] = useState(state.businesses[0] || null);
  const [selectedService, setSelectedService] = useState(null);
  const [selectedDate, setSelectedDate] = useState(new Date());
  const [selectedTime, setSelectedTime] = useState(null);
  const [clientInfo, setClientInfo] = useState({
    name: '',
    email: '',
    phone: '',
    notes: ''
  });
  const [bookingStep, setBookingStep] = useState(1);
  const [isBooked, setIsBooked] = useState(false);

  // Generate demo businesses if none exist
  const businesses = state.businesses.length > 0 ? state.businesses : [
    {
      businessId: 'demo-1',
      name: 'Bella\'s Hair Salon',
      contactEmail: 'info@bellahair.com',
      address: '123 Main St, Downtown',
      timezone: 'America/New_York'
    },
    {
      businessId: 'demo-2', 
      name: 'Elite Fitness Training',
      contactEmail: 'book@elitefitness.com',
      address: '456 Fitness Ave, Midtown',
      timezone: 'America/New_York'
    }
  ];

  // Get services for selected business
  const businessServices = selectedBusiness 
    ? actions.getBusinessServices(selectedBusiness.businessId) 
    : [
        { serviceId: 'demo-service-1', name: 'Hair Cut & Style', duration: 60, price: '75', businessId: 'demo-1' },
        { serviceId: 'demo-service-2', name: 'Hair Color', duration: 120, price: '150', businessId: 'demo-1' },
        { serviceId: 'demo-service-3', name: 'Personal Training', duration: 60, price: '80', businessId: 'demo-2' },
        { serviceId: 'demo-service-4', name: 'Group Fitness Class', duration: 45, price: '25', businessId: 'demo-2' }
      ].filter(s => s.businessId === selectedBusiness?.businessId);

  // Get existing appointments for selected business and date
  const existingAppointments = selectedBusiness 
    ? actions.getBusinessAppointments(selectedBusiness.businessId).filter(apt =>
        isSameDay(parseISO(apt.startTime), selectedDate)
      )
    : [];

  // Generate available time slots
  const generateTimeSlots = () => {
    const slots = [];
    const startHour = 9; // 9 AM
    const endHour = 17; // 5 PM
    const slotDuration = 30; // 30 minutes

    for (let hour = startHour; hour < endHour; hour++) {
      for (let minute = 0; minute < 60; minute += slotDuration) {
        const slotTime = new Date(selectedDate);
        slotTime.setHours(hour, minute, 0, 0);
        
        // Check if slot conflicts with existing appointments
        const isBooked = existingAppointments.some(apt => {
          const aptStart = parseISO(apt.startTime);
          const aptEnd = parseISO(apt.endTime);
          return slotTime >= aptStart && slotTime < aptEnd;
        });

        if (!isBooked) {
          slots.push(slotTime);
        }
      }
    }
    return slots;
  };

  const availableSlots = generateTimeSlots();

  // Generate next 14 days for date selection
  const availableDates = Array.from({ length: 14 }, (_, i) => addDays(new Date(), i));

  const handleServiceSelect = (service) => {
    setSelectedService(service);
    setBookingStep(2);
  };

  const handleTimeSelect = (time) => {
    setSelectedTime(time);
    setBookingStep(3);
  };

  const handleBookingSubmit = (e) => {
    e.preventDefault();
    
    // Create or find client
    let client = state.clients.find(c => 
      c.email === clientInfo.email && c.businessId === selectedBusiness.businessId
    );
    
    if (!client) {
      client = actions.addClient({
        ...clientInfo,
        businessId: selectedBusiness.businessId
      });
    }

    // Create appointment
    const endTime = addMinutes(selectedTime, selectedService.duration);
    const appointment = actions.addAppointment({
      businessId: selectedBusiness.businessId,
      clientId: client.clientId,
      serviceId: selectedService.serviceId,
      staffId: null, // For simplicity, not assigning specific staff
      startTime: selectedTime.toISOString(),
      endTime: endTime.toISOString(),
      notes: clientInfo.notes
    });

    setIsBooked(true);
    
    // Simulate sending confirmation (in real app, this would trigger email/SMS)
    console.log('Booking confirmation sent to:', clientInfo.email);
  };

  if (isBooked) {
    return (
      <div className="max-w-md mx-auto">
        <div className="card text-center">
          <div className="w-16 h-16 bg-accent rounded-full flex items-center justify-center mx-auto mb-4">
            <Check className="w-8 h-8 text-white" />
          </div>
          <h2 className="text-2xl font-semibold mb-2">Booking Confirmed!</h2>
          <p className="text-text-secondary mb-4">
            Your appointment has been successfully booked.
          </p>
          
          <div className="bg-surface p-4 rounded-lg mb-6 text-left">
            <h3 className="font-medium mb-2">Appointment Details:</h3>
            <div className="space-y-1 text-sm">
              <p><strong>Service:</strong> {selectedService.name}</p>
              <p><strong>Date:</strong> {format(selectedDate, 'EEEE, MMMM d, yyyy')}</p>
              <p><strong>Time:</strong> {format(selectedTime, 'h:mm a')}</p>
              <p><strong>Duration:</strong> {selectedService.duration} minutes</p>
              <p><strong>Price:</strong> ${selectedService.price}</p>
            </div>
          </div>

          <p className="text-sm text-text-secondary mb-4">
            A confirmation email has been sent to {clientInfo.email}. 
            You'll receive a reminder before your appointment.
          </p>

          <button
            onClick={() => {
              setIsBooked(false);
              setBookingStep(1);
              setSelectedService(null);
              setSelectedTime(null);
              setClientInfo({ name: '', email: '', phone: '', notes: '' });
            }}
            className="btn-primary w-full"
          >
            Book Another Appointment
          </button>
        </div>
      </div>
    );
  }

  return (
    <div className="max-w-4xl mx-auto">
      <div className="text-center mb-8">
        <h1 className="text-3xl font-bold text-text-primary mb-2">Book Your Appointment</h1>
        <p className="text-text-secondary">Choose a service and time that works for you</p>
      </div>

      {/* Progress Indicator */}
      <div className="flex items-center justify-center mb-8">
        {[1, 2, 3].map((step) => (
          <React.Fragment key={step}>
            <div className={`flex items-center justify-center w-8 h-8 rounded-full border-2 ${
              bookingStep >= step 
                ? 'bg-primary text-white border-primary' 
                : 'bg-white text-text-secondary border-gray-300'
            }`}>
              {step}
            </div>
            {step < 3 && (
              <div className={`w-16 h-1 mx-2 ${
                bookingStep > step ? 'bg-primary' : 'bg-gray-300'
              }`} />
            )}
          </React.Fragment>
        ))}
      </div>

      {/* Business Selection (for demo) */}
      {!state.currentUser && businesses.length > 1 && (
        <div className="card mb-6">
          <h3 className="text-lg font-semibold mb-4">Select Business</h3>
          <div className="grid gap-4">
            {businesses.map(business => (
              <button
                key={business.businessId}
                onClick={() => setSelectedBusiness(business)}
                className={`p-4 border rounded-lg text-left hover:border-primary transition-colors ${
                  selectedBusiness?.businessId === business.businessId ? 'border-primary bg-blue-50' : ''
                }`}
              >
                <h4 className="font-medium">{business.name}</h4>
                <p className="text-sm text-text-secondary">{business.address}</p>
              </button>
            ))}
          </div>
        </div>
      )}

      {/* Step 1: Service Selection */}
      {bookingStep === 1 && (
        <div className="card">
          <h3 className="text-lg font-semibold mb-4 flex items-center space-x-2">
            <User className="h-5 w-5" />
            <span>Choose a Service</span>
          </h3>
          
          {businessServices.length > 0 ? (
            <div className="grid gap-4">
              {businessServices.map(service => (
                <button
                  key={service.serviceId}
                  onClick={() => handleServiceSelect(service)}
                  className="p-4 border rounded-lg text-left hover:border-primary hover:bg-blue-50 transition-colors"
                >
                  <div className="flex items-start justify-between">
                    <div>
                      <h4 className="font-medium">{service.name}</h4>
                      {service.description && (
                        <p className="text-sm text-text-secondary mt-1">{service.description}</p>
                      )}
                      <div className="flex items-center space-x-4 mt-2 text-sm text-text-secondary">
                        <span className="flex items-center space-x-1">
                          <Clock size={14} />
                          <span>{service.duration} min</span>
                        </span>
                      </div>
                    </div>
                    <div className="text-right">
                      <p className="text-lg font-semibold">${service.price}</p>
                    </div>
                  </div>
                </button>
              ))}
            </div>
          ) : (
            <p className="text-center text-text-secondary py-8">
              No services available for booking at this time.
            </p>
          )}
        </div>
      )}

      {/* Step 2: Date and Time Selection */}
      {bookingStep === 2 && selectedService && (
        <div className="space-y-6">
          <div className="card">
            <h3 className="text-lg font-semibold mb-4 flex items-center space-x-2">
              <Calendar className="h-5 w-5" />
              <span>Select Date</span>
            </h3>
            <div className="grid grid-cols-2 sm:grid-cols-3 md:grid-cols-7 gap-2">
              {availableDates.map(date => (
                <button
                  key={date.toISOString()}
                  onClick={() => setSelectedDate(date)}
                  className={`p-3 border rounded-lg text-center hover:border-primary transition-colors ${
                    isSameDay(date, selectedDate) ? 'border-primary bg-blue-50' : ''
                  }`}
                >
                  <div className="text-xs text-text-secondary">
                    {format(date, 'EEE')}
                  </div>
                  <div className="font-medium">
                    {format(date, 'd')}
                  </div>
                  <div className="text-xs text-text-secondary">
                    {format(date, 'MMM')}
                  </div>
                </button>
              ))}
            </div>
          </div>

          <div className="card">
            <h3 className="text-lg font-semibold mb-4 flex items-center space-x-2">
              <Clock className="h-5 w-5" />
              <span>Select Time</span>
            </h3>
            {availableSlots.length > 0 ? (
              <div className="grid grid-cols-3 sm:grid-cols-4 md:grid-cols-6 gap-2">
                {availableSlots.map(slot => (
                  <button
                    key={slot.toISOString()}
                    onClick={() => handleTimeSelect(slot)}
                    className="p-3 border rounded-lg text-center hover:border-primary hover:bg-blue-50 transition-colors"
                  >
                    {format(slot, 'h:mm a')}
                  </button>
                ))}
              </div>
            ) : (
              <p className="text-center text-text-secondary py-8">
                No available time slots for this date. Please select another date.
              </p>
            )}
          </div>

          <div className="flex space-x-4">
            <button
              onClick={() => setBookingStep(1)}
              className="btn-secondary"
            >
              Back to Services
            </button>
          </div>
        </div>
      )}

      {/* Step 3: Client Information */}
      {bookingStep === 3 && selectedTime && (
        <div className="space-y-6">
          <div className="card">
            <h3 className="text-lg font-semibold mb-4 flex items-center space-x-2">
              <User className="h-5 w-5" />
              <span>Your Information</span>
            </h3>
            
            <form onSubmit={handleBookingSubmit} className="space-y-4">
              <div>
                <label className="block text-sm font-medium mb-2">Full Name *</label>
                <input
                  type="text"
                  required
                  className="input-field"
                  value={clientInfo.name}
                  onChange={(e) => setClientInfo({...clientInfo, name: e.target.value})}
                  placeholder="Your full name"
                />
              </div>
              
              <div>
                <label className="block text-sm font-medium mb-2">Email *</label>
                <input
                  type="email"
                  required
                  className="input-field"
                  value={clientInfo.email}
                  onChange={(e) => setClientInfo({...clientInfo, email: e.target.value})}
                  placeholder="your@email.com"
                />
              </div>
              
              <div>
                <label className="block text-sm font-medium mb-2">Phone Number</label>
                <input
                  type="tel"
                  className="input-field"
                  value={clientInfo.phone}
                  onChange={(e) => setClientInfo({...clientInfo, phone: e.target.value})}
                  placeholder="(555) 123-4567"
                />
              </div>
              
              <div>
                <label className="block text-sm font-medium mb-2">Notes (Optional)</label>
                <textarea
                  className="input-field"
                  rows={3}
                  value={clientInfo.notes}
                  onChange={(e) => setClientInfo({...clientInfo, notes: e.target.value})}
                  placeholder="Any special requests or notes..."
                />
              </div>

              <div className="flex space-x-4">
                <button
                  type="button"
                  onClick={() => setBookingStep(2)}
                  className="btn-secondary flex-1"
                >
                  Back to Time Selection
                </button>
                <button
                  type="submit"
                  className="btn-primary flex-1"
                >
                  Confirm Booking
                </button>
              </div>
            </form>
          </div>

          {/* Booking Summary */}
          <div className="card">
            <h3 className="text-lg font-semibold mb-4">Booking Summary</h3>
            <div className="space-y-2 text-sm">
              <div className="flex justify-between">
                <span>Service:</span>
                <span className="font-medium">{selectedService.name}</span>
              </div>
              <div className="flex justify-between">
                <span>Date:</span>
                <span className="font-medium">{format(selectedDate, 'EEEE, MMMM d, yyyy')}</span>
              </div>
              <div className="flex justify-between">
                <span>Time:</span>
                <span className="font-medium">{format(selectedTime, 'h:mm a')}</span>
              </div>
              <div className="flex justify-between">
                <span>Duration:</span>
                <span className="font-medium">{selectedService.duration} minutes</span>
              </div>
              <div className="flex justify-between border-t pt-2">
                <span className="font-medium">Total:</span>
                <span className="font-bold text-lg">${selectedService.price}</span>
              </div>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}

export default BookingInterface;