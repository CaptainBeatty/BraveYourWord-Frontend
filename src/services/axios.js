// src/services/axios.js
import axios from 'axios';

// Backend configurable via .env
const api = axios.create({
  baseURL: process.env.REACT_APP_BACKEND_URL || 'http://localhost:5000/api',
  withCredentials: true,
});
// Pas d’Authorization. Les cookies voyagent automatiquement.

export default api;
