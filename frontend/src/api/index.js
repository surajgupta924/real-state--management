import api from './axios';

export const authApi = {
  register: (data) => api.post('/auth/register', data),
  login: (data) => api.post('/auth/login', data),
  logout: () => api.post('/auth/logout'),
  getMe: () => api.get('/auth/me'),
  updateProfile: (data) => api.put('/auth/profile', data),
  changePassword: (data) => api.put('/auth/change-password', data),
};

export const propertyApi = {
  getAll: (params) => api.get('/properties', { params }),
  getFeatured: () => api.get('/properties/featured'),
  getById: (id) => api.get(`/properties/${id}`),
  compare: (ids) => api.get('/properties/compare', { params: { ids: ids.join(',') } }),
  create: (formData) => api.post('/properties', formData, { headers: { 'Content-Type': 'multipart/form-data' } }),
  update: (id, formData) => api.put(`/properties/${id}`, formData, { headers: { 'Content-Type': 'multipart/form-data' } }),
  delete: (id) => api.delete(`/properties/${id}`),
  moderate: (id, data) => api.patch(`/properties/${id}/moderate`, data),
};

export const leadApi = {
  create: (data) => api.post('/leads', data),
  getAll: (params) => api.get('/leads', { params }),
  getById: (id) => api.get(`/leads/${id}`),
  updateStatus: (id, data) => api.patch(`/leads/${id}/status`, data),
  addNote: (id, data) => api.post(`/leads/${id}/notes`, data),
  scheduleFollowUp: (id, data) => api.post(`/leads/${id}/follow-ups`, data),
  assign: (id, agentId) => api.patch(`/leads/${id}/assign`, { agentId }),
};

export const visitApi = {
  create: (data) => api.post('/visits', data),
  getAll: (params) => api.get('/visits', { params }),
  updateStatus: (id, data) => api.patch(`/visits/${id}/status`, data),
};

export const reviewApi = {
  create: (data) => api.post('/reviews', data),
  getByProperty: (propertyId) => api.get(`/reviews/property/${propertyId}`),
  getByAgent: (agentId) => api.get(`/reviews/agent/${agentId}`),
};

export const wishlistApi = {
  get: () => api.get('/wishlist'),
  toggle: (propertyId) => api.post('/wishlist/toggle', { propertyId }),
};

export const notificationApi = {
  getAll: () => api.get('/notifications'),
  markAsRead: (id) => api.patch(`/notifications/${id}/read`),
  markAllAsRead: () => api.patch('/notifications/read-all'),
};

export const adminApi = {
  getDashboard: () => api.get('/admin/dashboard'),
  getAgentDashboard: () => api.get('/admin/agent-dashboard'),
  getUsers: (params) => api.get('/admin/users', { params }),
  toggleBlockUser: (id) => api.patch(`/admin/users/${id}/toggle-block`),
  createAgent: (data) => api.post('/admin/agents', data),
};

export const analyticsApi = {
  getMostViewed: () => api.get('/analytics/most-viewed'),
  getTopLocations: () => api.get('/analytics/top-locations'),
  getLeadSources: () => api.get('/analytics/lead-sources'),
  getConversionFunnel: () => api.get('/analytics/conversion-funnel'),
  getLeadAnalytics: () => api.get('/analytics/leads'),
  getRevenue: () => api.get('/analytics/revenue'),
};
