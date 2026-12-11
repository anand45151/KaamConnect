import axios from 'axios';

export const api = axios.create({
  baseURL: '/api',
  headers: {
    'Content-Type': 'application/json',
  },
});

api.interceptors.request.use((config) => {
  const token = localStorage.getItem('kaamconnect_token');
  if (token) {
    config.headers.Authorization = `Bearer ${token}`;
  }
  return config;
});

export function getErrorMessage(error: unknown, fallback = 'Something went wrong'): string {
  if (axios.isAxiosError(error)) {
    const data = error.response?.data as { error?: string; details?: { message: string }[] } | undefined;
    if (data?.details && data.details.length > 0) {
      return data.details.map((d) => d.message).join(', ');
    }
    if (data?.error) return data.error;
  }
  if (error instanceof Error) return error.message;
  return fallback;
}
