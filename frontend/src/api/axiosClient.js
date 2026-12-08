import axios from 'axios';

const defaultBaseURL = import.meta.env.DEV
  ? import.meta.env.VITE_API_BASE_URL || 'http://localhost:5000/api/v1'
  : '/api/v1';
const axiosClient = axios.create({
  baseURL: defaultBaseURL,
  timeout: 20000,
  withCredentials: true,
  headers: { 'Content-Type': 'application/json' },
});

axiosClient.interceptors.response.use((response) => response, (error) => Promise.reject(error.response?.data || { message: 'Tidak dapat terhubung ke server.' }));
export default axiosClient;
