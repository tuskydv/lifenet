// API client for LifeNet
const API_BASE = '/.netlify/functions/api';

const getAuthToken = () => localStorage.getItem('token');

const apiRequest = async (endpoint, options = {}) => {
  const token = getAuthToken();
  const headers = {
    'Content-Type': 'application/json',
    ...(token && { Authorization: `Bearer ${token}` }),
  };

  const response = await fetch(`${API_BASE}${endpoint}`, {
    ...options,
    headers: { ...headers, ...options.headers },
  });

  if (!response.ok) {
    const error = await response.text();
    throw new Error(error || 'API request failed');
  }

  return response.json();
};

export const api = {
  auth: {
    login: (credentials) => apiRequest('/auth/login', {
      method: 'POST',
      body: JSON.stringify(credentials),
    }),
  },
  categories: {
    list: () => apiRequest('/categories'),
    create: (data) => apiRequest('/categories', {
      method: 'POST',
      body: JSON.stringify(data),
    }),
  },
  organs: {
    list: () => apiRequest('/organs'),
    create: (data) => apiRequest('/organs', {
      method: 'POST',
      body: JSON.stringify(data),
    }),
  },
  requests: {
    list: () => apiRequest('/requests'),
    create: (data) => apiRequest('/requests', {
      method: 'POST',
      body: JSON.stringify(data),
    }),
  },
  centers: {
    list: () => apiRequest('/centers'),
  },
  bloodInventory: {
    list: () => apiRequest('/blood-inventory'),
    update: (id, data) => apiRequest(`/blood-inventory/${id}`, {
      method: 'PUT',
      body: JSON.stringify(data),
    }),
  },
  alerts: {
    list: () => apiRequest('/alerts'),
  },
  kpis: {
    get: () => apiRequest('/kpis'),
  },
};
