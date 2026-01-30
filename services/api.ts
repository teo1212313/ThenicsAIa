
import { User } from '../types';
import { localBackend } from './localBackend';

const getBaseUrl = () => {
    try {
        if (typeof process !== 'undefined' && process.env && process.env.VITE_API_URL) {
            return process.env.VITE_API_URL;
        }
    } catch (e) {}
    return '/api';
};

const BASE_URL = getBaseUrl();
// Set to true to bypass potentially broken network proxies in the development environment
let isLocalMode = true; 

const fetchWithTimeout = async (url: string, options: RequestInit = {}, timeout = 1000) => {
    const controller = new AbortController();
    const id = setTimeout(() => controller.abort(), timeout);
    try {
        const response = await fetch(url, { ...options, signal: controller.signal });
        clearTimeout(id);
        return response;
    } catch (error) {
        clearTimeout(id);
        throw error;
    }
};

const validateResponse = async (res: Response) => {
    const contentType = res.headers.get('content-type');
    if (!contentType || !contentType.includes('application/json')) {
        await res.text();
        throw new Error('Connection failed');
    }
    const data = await res.json();
    if (!res.ok) throw new Error(data.error || 'Request failed');
    return data;
};

export const apiService = {
  isLocal: () => isLocalMode,

  getAuthHeader: () => {
    const token = localStorage.getItem('auth_token');
    return token ? { 'Authorization': `Bearer ${token}`, 'Content-Type': 'application/json' } : { 'Content-Type': 'application/json' };
  },

  signup: async (userData: any): Promise<User> => {
    if (isLocalMode) {
        const { user, token } = await localBackend.signup(userData);
        localStorage.setItem('auth_token', token);
        return user;
    }

    try {
        const res = await fetchWithTimeout(`${BASE_URL}/auth/signup`, {
            method: 'POST',
            headers: { 'Content-Type': 'application/json' },
            body: JSON.stringify(userData),
        }, 1000);
        
        const data = await validateResponse(res);
        localStorage.setItem('auth_token', data.token);
        return data.user;
    } catch (e: any) {
        isLocalMode = true;
        const { user, token } = await localBackend.signup(userData);
        localStorage.setItem('auth_token', token);
        return user;
    }
  },

  login: async (email: string, password: string): Promise<User> => {
    if (isLocalMode) {
        const { user, token } = await localBackend.login(email, password);
        localStorage.setItem('auth_token', token);
        return user;
    }

    try {
        const res = await fetchWithTimeout(`${BASE_URL}/auth/login`, {
            method: 'POST',
            headers: { 'Content-Type': 'application/json' },
            body: JSON.stringify({ email, password }),
        }, 1000);

        const data = await validateResponse(res);
        localStorage.setItem('auth_token', data.token);
        return data.user;
    } catch (e: any) {
        try {
            const { user, token } = await localBackend.login(email, password);
            isLocalMode = true;
            localStorage.setItem('auth_token', token);
            return user;
        } catch (localErr: any) {
            throw new Error(localErr.message || "Invalid credentials");
        }
    }
  },

  changePassword: async (currentPassword: string, newPassword: string): Promise<void> => {
    if (isLocalMode) {
        return await localBackend.changePassword(currentPassword, newPassword);
    }
    try {
        const res = await fetchWithTimeout(`${BASE_URL}/auth/change-password`, {
            method: 'POST',
            headers: apiService.getAuthHeader(),
            body: JSON.stringify({ currentPassword, newPassword }),
        }, 1500);
        await validateResponse(res);
    } catch (e: any) {
        if (e.message?.includes('Token')) {
             throw e;
        }
        return await localBackend.changePassword(currentPassword, newPassword);
    }
  },

  syncUser: async (): Promise<{ user: User | null, status: number }> => {
    const token = localStorage.getItem('auth_token');
    if (!token) return { user: null, status: 401 };

    if (token.startsWith('local_token_')) {
        const user = await localBackend.getMe();
        return { user, status: user ? 200 : 401 };
    }

    try {
        const res = await fetchWithTimeout(`${BASE_URL}/user/me`, {
          method: 'GET',
          headers: apiService.getAuthHeader(),
        }, 1200);
        
        const data = await validateResponse(res);
        return { user: data, status: 200 };
    } catch (e) {
        const user = await localBackend.getMe();
        return { user, status: user ? 200 : 401 };
    }
  },

  updateUser: async (updates: Partial<User>): Promise<User> => {
    if (isLocalMode) return await localBackend.updateUser(updates);
    try {
        const res = await fetchWithTimeout(`${BASE_URL}/user/update`, {
          method: 'PUT',
          headers: apiService.getAuthHeader(),
          body: JSON.stringify(updates),
        }, 1500);
        const data = await validateResponse(res);
        return data.user;
    } catch (e) {
        return await localBackend.updateUser(updates);
    }
  }
};
