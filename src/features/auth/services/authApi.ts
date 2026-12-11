import { requestJson } from '../../../shared/services/httpClient';
import type { AuthState } from '../types/auth.types';

export const authApi = {
  getMe: () => requestJson<AuthState>('/api/auth/me'),

  register: (payload: { name: string; email: string; password: string }) =>
    requestJson<AuthState>('/api/auth/register', {
      method: 'POST',
      body: JSON.stringify(payload),
    }),

  login: (payload: { email: string; password: string }) =>
    requestJson<AuthState>('/api/auth/login', {
      method: 'POST',
      body: JSON.stringify(payload),
    }),

  logout: () =>
    requestJson<AuthState>('/api/auth/logout', {
      method: 'POST',
    }),
};
