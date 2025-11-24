import axios from 'axios';

const API_BASE = '/api';

const api = axios.create({
  baseURL: API_BASE,
});

api.interceptors.request.use((config) => {
  const token = localStorage.getItem('token');
  if (token) {
    config.headers.Authorization = `Bearer ${token}`;
  }
  return config;
});

export const authAPI = {
  signup: (data) => api.post('/auth/signup', data),
  login: (data) => api.post('/auth/login', data),
};

export const adminAPI = {
  getEmployees: () => api.get('/admin/employees'),
  getPendingApprovals: () => api.get('/admin/pending-approvals'),
  approveEmployee: (id) => api.post(`/admin/approve-employee/${id}`),
  rejectEmployee: (id) => api.post(`/admin/reject-employee/${id}`),
  getPendingCustomers: () => api.get('/admin/pending-customers'),
  approveCustomer: (id) => api.post(`/admin/approve-customer/${id}`),
  rejectCustomer: (id) => api.post(`/admin/reject-customer/${id}`),
  getServices: () => api.get('/admin/services'),
  updateService: (id, data) => api.put(`/admin/services/${id}`, data),
  getDashboardStats: () => api.get('/admin/dashboard-stats'),
  createAnnouncement: (data) => api.post('/admin/announcements', data),
};

export const employeeAPI = {
  getProfile: () => api.get('/employee/profile'),
  updateProfile: (data) => api.put('/employee/profile', data),
  addCustomer: (data) => api.post('/employee/customers', data),
  getMyCustomers: () => api.get('/employee/customers'),
  getMyCommissions: () => api.get('/employee/commissions'),
  getMyTasks: () => api.get('/employee/tasks'),
  completeTask: (id) => api.post(`/employee/tasks/${id}/complete`),
  getDashboardStats: () => api.get('/employee/dashboard-stats'),
};

export default api;
