import axios from 'axios';

export const API_URL = process.env.REACT_APP_API_URL || 'http://localhost:5001/api';

axios.defaults.baseURL = API_URL;

// Pictures uploaded in the dashboard are stored as /uploads/… on the API server.
export const mediaUrl = (src) => (src?.startsWith('/uploads/') ? API_URL.replace(/\/api\/?$/, '') + src : src);

export const errorText = (error, fallback = 'That didn’t work. Try again.') =>
  error.response?.data?.message || (error.request ? 'Can’t reach the server. Check that it’s running and try again.' : fallback);
