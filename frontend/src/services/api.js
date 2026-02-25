/**
 * API SERVICE
 * ===========
 * This file handles all communication with the backend
 * 
 * How it works:
 * 1. Creates axios instance with base URL
 * 2. Adds JWT token to every request automatically
 * 3. Handles errors (like expired tokens)
 * 4. Provides easy-to-use API functions
 */

import axios from 'axios';

// Base URL for API
const API_BASE_URL = 'http://localhost:5000/api';

// Create axios instance
const api = axios.create({
  baseURL: API_BASE_URL,
  headers: {
    'Content-Type': 'application/json',
  },
});

// Request interceptor - adds token to every request
api.interceptors.request.use(
  (config) => {
    const token = localStorage.getItem('token');
    if (token) {
      config.headers.Authorization = `Bearer ${token}`;
    }
    return config;
  },
  (error) => {
    return Promise.reject(error);
  }
);

// Response interceptor - handles errors
api.interceptors.response.use(
  (response) => response,
  (error) => {
    // If token expired, logout user
    if (error.response?.status === 401) {
      localStorage.removeItem('token');
      localStorage.removeItem('user');
      window.location.href = '/login';
    }
    return Promise.reject(error);
  }
);

// ============================================================================
// AUTHENTICATION API
// ============================================================================

export const authAPI = {
  // Login user
  login: (credentials) => api.post('/auth/login', credentials),
  
  // Register new user
  register: (userData) => api.post('/auth/register', userData),
  
  // Verify token
  verify: () => api.get('/auth/verify'),
};

// ============================================================================
// STUDENT API
// ============================================================================

export const studentAPI = {
  // Get all students
  getAll: (params) => api.get('/students', { params }),
  
  // Get student by ID
  getById: (id) => api.get(`/students/${id}`),
  
  // Get current student profile
  getProfile: () => api.get('/students/profile'),
  
  // Create new student
  create: (data) => api.post('/students', data),
  
  // Update student
  update: (id, data) => api.put(`/students/${id}`, data),
};

// ============================================================================
// SCHOLARSHIP PREDICTION API
// ============================================================================

export const scholarshipAPI = {
  // Predict for single student
  predict: (studentId) => api.post('/predictions/scholarship', { student_id: studentId }),
  
  // Predict for multiple students
  predictBatch: (studentIds) => api.post('/predictions/scholarship/batch', { student_ids: studentIds }),
  
  // Get eligible students
  getEligible: () => api.get('/predictions/scholarship/eligible'),
};

// ============================================================================
// DROPOUT PREDICTION API
// ============================================================================

export const dropoutAPI = {
  // Predict for single student
  predict: (studentId) => api.post('/predictions/dropout', { student_id: studentId }),
  
  // Predict for multiple students
  predictBatch: (studentIds) => api.post('/predictions/dropout/batch', { student_ids: studentIds }),
  
  // Get high-risk students
  getHighRisk: (riskLevel = 'high') => api.get('/predictions/dropout/high-risk', { 
    params: { risk_level: riskLevel } 
  }),
};

// ============================================================================
// NOTIFICATION API
// ============================================================================

export const notificationAPI = {
  // Get student notifications
  getStudentNotifications: () => api.get('/notifications/student'),
  
  // Mark as read
  markAsRead: (id) => api.put(`/notifications/${id}/read`),
};

// ============================================================================
// DASHBOARD API
// ============================================================================

export const dashboardAPI = {
  // Get admin dashboard stats
  getAdminStats: () => api.get('/dashboard/admin'),
};

// ============================================================================
// HEALTH CHECK
// ============================================================================

export const healthAPI = {
  // Check if backend is running
  check: () => api.get('/health'),
};

export default api;