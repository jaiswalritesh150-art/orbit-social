import axios from 'axios';
const api = axios.create({ baseURL: import.meta.env.VITE_API_URL || 'http://localhost:5000/api', timeout: 60000 });
api.interceptors.request.use((c) => {
  const token = localStorage.getItem('token');
  if (token) c.headers.Authorization = `Bearer ${token}`;
  return c;
});
api.interceptors.response.use(undefined, (err) => {
  if (err.response?.status === 401 && localStorage.getItem('token')) window.dispatchEvent(new Event('logout'));
  return Promise.reject(err);
});
export const errorText = (e) => e.response?.data?.message || 'Cannot reach the server. Try again.';
export default api;
