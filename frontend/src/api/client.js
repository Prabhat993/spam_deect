import axios from 'axios';

const API_BASE = 'http://localhost:5000/api';

const client = axios.create({
  baseURL: API_BASE,
  headers: { 'Content-Type': 'application/json' },
});

// Attach JWT token to every request
client.interceptors.request.use((config) => {
  const token = localStorage.getItem('token');
  if (token) config.headers.Authorization = `Bearer ${token}`;
  return config;
});

// Handle 401 globally (token expired)
client.interceptors.response.use(
  (res) => res,
  (err) => {
    if (err.response?.status === 401) {
      localStorage.removeItem('token');
      localStorage.removeItem('user');
      window.location.href = '/login';
    }
    return Promise.reject(err);
  }
);

export default client;

// ── Auth API ────────────────────────────────────────────────
export const authAPI = {
  register: (data) => client.post('/auth/register', data),
  login: (data) => client.post('/auth/login', data),
  me: () => client.get('/auth/me'),
};

// ── Emails API ──────────────────────────────────────────────
export const emailsAPI = {
  list: (params) => client.get('/emails', { params }),
  get: (id) => client.get(`/emails/${id}`),
  create: (data) => client.post('/emails', data),
  update: (id, data) => client.put(`/emails/${id}`, data),
  delete: (id) => client.delete(`/emails/${id}`),
  stats: () => client.get('/emails/stats'),
};
