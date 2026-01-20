import axios from 'axios';

const API_BASE_URL = import.meta.env.VITE_API_URL || 'http://localhost:3001/api';

const apiClient = axios.create({
  baseURL: API_BASE_URL,
  headers: {
    'Content-Type': 'application/json',
  },
});

// Add token to requests if available
apiClient.interceptors.request.use((config) => {
  const token = localStorage.getItem('token');
  if (token) {
    config.headers.Authorization = `Bearer ${token}`;
  }
  return config;
});

export const api = {
  // Auth
  register: async (username: string, password: string) => {
    const response = await apiClient.post('/auth/register', { username, password });
    return response.data;
  },

  login: async (username: string, password: string) => {
    const response = await apiClient.post('/auth/login', { username, password });
    return response.data;
  },

  // Calculations
  getCalculations: async () => {
    const response = await apiClient.get('/calculations');
    return response.data;
  },

  createStartingNumber: async (startingNumber: number) => {
    const response = await apiClient.post('/calculations/start', {
      starting_number: startingNumber,
    });
    return response.data;
  },

  addOperation: async (parentId: number, operation: string, rightOperand: number) => {
    const response = await apiClient.post(`/calculations/${parentId}/operation`, {
      operation,
      right_operand: rightOperand,
    });
    return response.data;
  },
};
