import React, { createContext, useContext, useReducer, useEffect } from 'react';

const AppContext = createContext();

const initialState = {
  currentUser: null,
  businesses: [],
  services: [],
  staff: [],
  clients: [],
  appointments: [],
  currentView: 'home',
  selectedBusiness: null,
  isLoading: false,
  error: null,
};

function appReducer(state, action) {
  switch (action.type) {
    case 'SET_LOADING':
      return { ...state, isLoading: action.payload };
    
    case 'SET_ERROR':
      return { ...state, error: action.payload, isLoading: false };
    
    case 'SET_CURRENT_VIEW':
      return { ...state, currentView: action.payload };
    
    case 'SET_CURRENT_USER':
      return { ...state, currentUser: action.payload };
    
    case 'SET_SELECTED_BUSINESS':
      return { ...state, selectedBusiness: action.payload };
    
    case 'ADD_BUSINESS':
      const newBusinesses = [...state.businesses, action.payload];
      return { ...state, businesses: newBusinesses };
    
    case 'UPDATE_BUSINESS':
      return {
        ...state,
        businesses: state.businesses.map(b => 
          b.businessId === action.payload.businessId ? action.payload : b
        )
      };
    
    case 'ADD_SERVICE':
      return { ...state, services: [...state.services, action.payload] };
    
    case 'UPDATE_SERVICE':
      return {
        ...state,
        services: state.services.map(s => 
          s.serviceId === action.payload.serviceId ? action.payload : s
        )
      };
    
    case 'DELETE_SERVICE':
      return {
        ...state,
        services: state.services.filter(s => s.serviceId !== action.payload)
      };
    
    case 'ADD_STAFF':
      return { ...state, staff: [...state.staff, action.payload] };
    
    case 'UPDATE_STAFF':
      return {
        ...state,
        staff: state.staff.map(s => 
          s.staffId === action.payload.staffId ? action.payload : s
        )
      };
    
    case 'DELETE_STAFF':
      return {
        ...state,
        staff: state.staff.filter(s => s.staffId !== action.payload)
      };
    
    case 'ADD_CLIENT':
      return { ...state, clients: [...state.clients, action.payload] };
    
    case 'UPDATE_CLIENT':
      return {
        ...state,
        clients: state.clients.map(c => 
          c.clientId === action.payload.clientId ? action.payload : c
        )
      };
    
    case 'ADD_APPOINTMENT':
      return { ...state, appointments: [...state.appointments, action.payload] };
    
    case 'UPDATE_APPOINTMENT':
      return {
        ...state,
        appointments: state.appointments.map(a => 
          a.appointmentId === action.payload.appointmentId ? action.payload : a
        )
      };
    
    case 'DELETE_APPOINTMENT':
      return {
        ...state,
        appointments: state.appointments.filter(a => a.appointmentId !== action.payload)
      };
    
    case 'LOAD_DATA':
      return { ...state, ...action.payload };
    
    default:
      return state;
  }
}

export function AppProvider({ children }) {
  const [state, dispatch] = useReducer(appReducer, initialState);

  // Load data from localStorage on mount
  useEffect(() => {
    const savedData = localStorage.getItem('appointease-data');
    if (savedData) {
      try {
        const parsedData = JSON.parse(savedData);
        dispatch({ type: 'LOAD_DATA', payload: parsedData });
      } catch (error) {
        console.error('Error loading saved data:', error);
      }
    }
  }, []);

  // Save data to localStorage whenever state changes
  useEffect(() => {
    const dataToSave = {
      businesses: state.businesses,
      services: state.services,
      staff: state.staff,
      clients: state.clients,
      appointments: state.appointments,
      currentUser: state.currentUser,
    };
    localStorage.setItem('appointease-data', JSON.stringify(dataToSave));
  }, [state.businesses, state.services, state.staff, state.clients, state.appointments, state.currentUser]);

  const generateId = () => Date.now().toString(36) + Math.random().toString(36).substr(2);

  const actions = {
    setCurrentView: (view) => dispatch({ type: 'SET_CURRENT_VIEW', payload: view }),
    setCurrentUser: (user) => dispatch({ type: 'SET_CURRENT_USER', payload: user }),
    setSelectedBusiness: (business) => dispatch({ type: 'SET_SELECTED_BUSINESS', payload: business }),
    
    addBusiness: (businessData) => {
      const business = { ...businessData, businessId: generateId() };
      dispatch({ type: 'ADD_BUSINESS', payload: business });
      return business;
    },
    
    updateBusiness: (business) => dispatch({ type: 'UPDATE_BUSINESS', payload: business }),
    
    addService: (serviceData) => {
      const service = { ...serviceData, serviceId: generateId() };
      dispatch({ type: 'ADD_SERVICE', payload: service });
      return service;
    },
    
    updateService: (service) => dispatch({ type: 'UPDATE_SERVICE', payload: service }),
    deleteService: (serviceId) => dispatch({ type: 'DELETE_SERVICE', payload: serviceId }),
    
    addStaff: (staffData) => {
      const staff = { ...staffData, staffId: generateId() };
      dispatch({ type: 'ADD_STAFF', payload: staff });
      return staff;
    },
    
    updateStaff: (staff) => dispatch({ type: 'UPDATE_STAFF', payload: staff }),
    deleteStaff: (staffId) => dispatch({ type: 'DELETE_STAFF', payload: staffId }),
    
    addClient: (clientData) => {
      const client = { ...clientData, clientId: generateId() };
      dispatch({ type: 'ADD_CLIENT', payload: client });
      return client;
    },
    
    updateClient: (client) => dispatch({ type: 'UPDATE_CLIENT', payload: client }),
    
    addAppointment: (appointmentData) => {
      const appointment = { 
        ...appointmentData, 
        appointmentId: generateId(),
        status: 'scheduled'
      };
      dispatch({ type: 'ADD_APPOINTMENT', payload: appointment });
      
      // Simulate sending reminder (in real app, this would be handled by backend)
      console.log(`Appointment reminder scheduled for ${appointment.clientId}`);
      
      return appointment;
    },
    
    updateAppointment: (appointment) => dispatch({ type: 'UPDATE_APPOINTMENT', payload: appointment }),
    deleteAppointment: (appointmentId) => dispatch({ type: 'DELETE_APPOINTMENT', payload: appointmentId }),
    
    // Helper functions
    getBusinessServices: (businessId) => 
      state.services.filter(s => s.businessId === businessId),
    
    getBusinessStaff: (businessId) => 
      state.staff.filter(s => s.businessId === businessId),
    
    getBusinessClients: (businessId) => 
      state.clients.filter(c => c.businessId === businessId),
    
    getBusinessAppointments: (businessId) => 
      state.appointments.filter(a => a.businessId === businessId),
    
    getClientAppointments: (clientId) => 
      state.appointments.filter(a => a.clientId === clientId),
  };

  return (
    <AppContext.Provider value={{ state, actions }}>
      {children}
    </AppContext.Provider>
  );
}

export const useApp = () => {
  const context = useContext(AppContext);
  if (!context) {
    throw new Error('useApp must be used within an AppProvider');
  }
  return context;
};