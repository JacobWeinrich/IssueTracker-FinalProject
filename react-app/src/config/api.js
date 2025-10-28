// API Configuration
// In development, Vite proxy handles /api routes
// In production, we need to use the full API URL
const isDevelopment = import.meta.env.DEV;
const API_BASE_URL = import.meta.env.VITE_API_BASE_URL || 'https://api.issuetracker-demo.jakeweinrich.com';

export const config = {
  // For API calls, use relative path in dev (proxy handles it), full URL in production
  apiBaseUrl: isDevelopment ? '' : API_BASE_URL,
  // For Socket.IO, always use the full URL
  socketUrl: API_BASE_URL,
};

export default config;
