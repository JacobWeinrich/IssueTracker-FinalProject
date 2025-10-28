import axios from 'axios';
import config from './api';

// Create axios instance with proper base URL
const apiClient = axios.create({
  baseURL: config.apiBaseUrl,
  withCredentials: true,
});

export default apiClient;
