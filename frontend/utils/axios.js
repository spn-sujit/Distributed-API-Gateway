import axios from 'axios';

const managementApi = axios.create({
  baseURL: import.meta.env.VITE_MANAGEMENT_API_URL ?? 'http://127.0.0.1:5000',
  timeout: 10_000,
  headers: {
    'Content-Type': 'application/json',
  },
});

export default managementApi;
