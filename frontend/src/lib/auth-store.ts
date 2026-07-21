import { create } from 'zustand';
import { persist } from 'zustand/middleware';
import api from './api';

export type UserRole = 'super_admin' | 'admin' | 'provider' | 'employee' | 'client';

export interface User {
  id: string;
  email: string;
  firstName: string;
  lastName: string;
  role: UserRole;
  avatar?: string;
  phone?: string;
  username?: string;
  isVerified: boolean;
  twoFactorEnabled: boolean;
  connectedProviders: string[];
}

interface LoginResult {
  success: boolean;
  error?: string;
}

interface AuthState {
  user: User | null;
  token: string | null;
  refreshToken: string | null;
  isAuthenticated: boolean;
  isLoading: boolean;

  login: (email: string, password: string) => Promise<LoginResult>;
  loginWithPhone: (phone: string, code: string) => Promise<LoginResult>;
  register: (data: {
    email: string;
    password: string;
    firstName: string;
    lastName: string;
    phone?: string;
    username?: string;
  }) => Promise<LoginResult>;
  logout: () => Promise<void>;
  updateProfile: (data: Partial<User>) => Promise<LoginResult>;
  changePassword: (data: { currentPassword: string; newPassword: string }) => Promise<LoginResult>;
  forgotPassword: (email: string) => Promise<LoginResult>;
  resetPassword: (token: string, password: string) => Promise<LoginResult>;
  verifyEmail: (token: string) => Promise<LoginResult>;
  verifyPhone: (code: string) => Promise<LoginResult>;
  sendPhoneCode: (phone: string) => Promise<LoginResult>;
  enable2FA: () => Promise<{ success: boolean; secret?: string; qrCode?: string; error?: string }>;
  disable2FA: (code: string) => Promise<LoginResult>;
  verify2FA: (code: string) => Promise<LoginResult>;
  linkProvider: (provider: string) => Promise<{ success: boolean; url?: string; error?: string }>;
  unlinkProvider: (provider: string) => Promise<LoginResult>;
  getSessions: () => Promise<{ success: boolean; sessions?: any[]; error?: string }>;
  revokeSession: (id: string) => Promise<LoginResult>;
  revokeAllSessions: () => Promise<LoginResult>;
  getActivity: () => Promise<{ success: boolean; activity?: any[]; error?: string }>;
  getRedirectPath: () => string;
  setUser: (user: User) => void;
  setTokens: (token: string, refreshToken: string) => void;
  refreshAccessToken: () => Promise<boolean>;
}

function setCookie(name: string, value: string, maxAge: number) {
  document.cookie = `${name}=${value}; path=/; max-age=${maxAge}; SameSite=Lax`;
}

function removeCookie(name: string) {
  document.cookie = `${name}=; path=/; max-age=0`;
}

function syncTokens(accessToken: string, refreshToken: string) {
  localStorage.setItem('auth-token', accessToken);
  localStorage.setItem('refresh-token', refreshToken);
  setCookie('auth-token', accessToken, 60 * 60 * 24 * 7);
  setCookie('refresh-token', refreshToken, 60 * 60 * 24 * 30);
}

function clearTokens() {
  localStorage.removeItem('auth-token');
  localStorage.removeItem('refresh-token');
  removeCookie('auth-token');
  removeCookie('refresh-token');
}

function extractTokens(data: any) {
  return {
    accessToken: data.accessToken || data.token,
    refreshToken: data.refreshToken,
  };
}

export const useAuthStore = create<AuthState>()(
  persist(
    (set, get) => ({
      user: null,
      token: null,
      refreshToken: null,
      isAuthenticated: false,
      isLoading: false,

      setUser: (user: User) => {
        set({ user });
      },

      setTokens: (token: string, refreshToken: string) => {
        syncTokens(token, refreshToken);
        set({ token, refreshToken, isAuthenticated: true });
      },

      login: async (email, password) => {
        try {
          set({ isLoading: true });
          const { data } = await api.post('/auth/login', { email, password });
          const result = data.data || data;
          const { accessToken, refreshToken } = extractTokens(result);
          syncTokens(accessToken, refreshToken);
          set({
            user: result.user,
            token: accessToken,
            refreshToken,
            isAuthenticated: true,
            isLoading: false,
          });
          return { success: true };
        } catch (error: any) {
          set({ isLoading: false });
          const msg = error.response?.data?.message || 'Credenciales inválidas';
          return { success: false, error: Array.isArray(msg) ? msg.join(', ') : msg };
        }
      },

      loginWithPhone: async (phone, code) => {
        try {
          set({ isLoading: true });
          const { data } = await api.post('/auth/login-phone', { phone, code });
          const result = data.data || data;
          const { accessToken, refreshToken } = extractTokens(result);
          syncTokens(accessToken, refreshToken);
          set({
            user: result.user,
            token: accessToken,
            refreshToken,
            isAuthenticated: true,
            isLoading: false,
          });
          return { success: true };
        } catch (error: any) {
          set({ isLoading: false });
          const msg = error.response?.data?.message || 'Código inválido';
          return { success: false, error: Array.isArray(msg) ? msg.join(', ') : msg };
        }
      },

      register: async (registerData) => {
        try {
          set({ isLoading: true });
          const { data } = await api.post('/auth/register', registerData);
          const result = data.data || data;
          const { accessToken, refreshToken } = extractTokens(result);
          syncTokens(accessToken, refreshToken);
          set({
            user: result.user,
            token: accessToken,
            refreshToken,
            isAuthenticated: true,
            isLoading: false,
          });
          return { success: true };
        } catch (error: any) {
          set({ isLoading: false });
          const msg = error.response?.data?.message || 'Error al registrar usuario';
          return { success: false, error: Array.isArray(msg) ? msg.join(', ') : msg };
        }
      },

      logout: async () => {
        try {
          await api.post('/auth/logout').catch(() => {});
        } finally {
          clearTokens();
          set({
            user: null,
            token: null,
            refreshToken: null,
            isAuthenticated: false,
          });
        }
      },

      updateProfile: async (profileData) => {
        try {
          const { data } = await api.put('/auth/profile', profileData);
          const updatedUser = data.data || data;
          set({ user: { ...get().user!, ...updatedUser } });
          return { success: true };
        } catch (error: any) {
          const msg = error.response?.data?.message || 'Error al actualizar perfil';
          return { success: false, error: Array.isArray(msg) ? msg.join(', ') : msg };
        }
      },

      changePassword: async (passwordData) => {
        try {
          await api.put('/auth/change-password', passwordData);
          return { success: true };
        } catch (error: any) {
          const msg = error.response?.data?.message || 'Error al cambiar contraseña';
          return { success: false, error: Array.isArray(msg) ? msg.join(', ') : msg };
        }
      },

      forgotPassword: async (email) => {
        try {
          await api.post('/auth/forgot-password', { email });
          return { success: true };
        } catch (error: any) {
          const msg = error.response?.data?.message || 'Error al enviar correo de recuperación';
          return { success: false, error: Array.isArray(msg) ? msg.join(', ') : msg };
        }
      },

      resetPassword: async (token, password) => {
        try {
          await api.post('/auth/reset-password', { token, password });
          return { success: true };
        } catch (error: any) {
          const msg = error.response?.data?.message || 'Error al restablecer contraseña';
          return { success: false, error: Array.isArray(msg) ? msg.join(', ') : msg };
        }
      },

      verifyEmail: async (token) => {
        try {
          await api.post('/auth/verify-email', { token });
          const user = get().user;
          if (user) set({ user: { ...user, isVerified: true } });
          return { success: true };
        } catch (error: any) {
          const msg = error.response?.data?.message || 'Error al verificar correo';
          return { success: false, error: Array.isArray(msg) ? msg.join(', ') : msg };
        }
      },

      verifyPhone: async (code) => {
        try {
          await api.post('/auth/verify-phone', { code });
          return { success: true };
        } catch (error: any) {
          const msg = error.response?.data?.message || 'Código de verificación inválido';
          return { success: false, error: Array.isArray(msg) ? msg.join(', ') : msg };
        }
      },

      sendPhoneCode: async (phone) => {
        try {
          await api.post('/auth/send-phone-code', { phone });
          return { success: true };
        } catch (error: any) {
          const msg = error.response?.data?.message || 'Error al enviar código';
          return { success: false, error: Array.isArray(msg) ? msg.join(', ') : msg };
        }
      },

      enable2FA: async () => {
        try {
          const { data } = await api.post('/auth/2fa/enable');
          const result = data.data || data;
          return { success: true, secret: result.secret, qrCode: result.qrCode };
        } catch (error: any) {
          const msg = error.response?.data?.message || 'Error al habilitar 2FA';
          return { success: false, error: Array.isArray(msg) ? msg.join(', ') : msg };
        }
      },

      disable2FA: async (code) => {
        try {
          await api.post('/auth/2fa/disable', { code });
          const user = get().user;
          if (user) set({ user: { ...user, twoFactorEnabled: false } });
          return { success: true };
        } catch (error: any) {
          const msg = error.response?.data?.message || 'Código 2FA inválido';
          return { success: false, error: Array.isArray(msg) ? msg.join(', ') : msg };
        }
      },

      verify2FA: async (code) => {
        try {
          const { data } = await api.post('/auth/2fa/verify', { code });
          const result = data.data || data;
          const user = get().user;
          if (user) set({ user: { ...user, twoFactorEnabled: true } });
          if (result.accessToken) {
            const { accessToken, refreshToken } = extractTokens(result);
            syncTokens(accessToken, refreshToken);
            set({ token: accessToken, refreshToken });
          }
          return { success: true };
        } catch (error: any) {
          const msg = error.response?.data?.message || 'Código 2FA inválido';
          return { success: false, error: Array.isArray(msg) ? msg.join(', ') : msg };
        }
      },

      linkProvider: async (provider) => {
        try {
          const { data } = await api.post(`/auth/link/${provider}`);
          const result = data.data || data;
          const user = get().user;
          if (user && result.connectedProviders) {
            set({ user: { ...user, connectedProviders: result.connectedProviders } });
          }
          return { success: true, url: result.url };
        } catch (error: any) {
          const msg = error.response?.data?.message || 'Error al vincular proveedor';
          return { success: false, error: Array.isArray(msg) ? msg.join(', ') : msg };
        }
      },

      unlinkProvider: async (provider) => {
        try {
          const { data } = await api.delete(`/auth/unlink/${provider}`);
          const result = data.data || data;
          const user = get().user;
          if (user && result.connectedProviders) {
            set({ user: { ...user, connectedProviders: result.connectedProviders } });
          }
          return { success: true };
        } catch (error: any) {
          const msg = error.response?.data?.message || 'Error al desvincular proveedor';
          return { success: false, error: Array.isArray(msg) ? msg.join(', ') : msg };
        }
      },

      getSessions: async () => {
        try {
          const { data } = await api.get('/auth/sessions');
          return { success: true, sessions: data.data || data };
        } catch (error: any) {
          const msg = error.response?.data?.message || 'Error al obtener sesiones';
          return { success: false, error: Array.isArray(msg) ? msg.join(', ') : msg };
        }
      },

      revokeSession: async (id) => {
        try {
          await api.delete(`/auth/sessions/${id}`);
          return { success: true };
        } catch (error: any) {
          const msg = error.response?.data?.message || 'Error al revocar sesión';
          return { success: false, error: Array.isArray(msg) ? msg.join(', ') : msg };
        }
      },

      revokeAllSessions: async () => {
        try {
          await api.delete('/auth/sessions');
          return { success: true };
        } catch (error: any) {
          const msg = error.response?.data?.message || 'Error al revocar sesiones';
          return { success: false, error: Array.isArray(msg) ? msg.join(', ') : msg };
        }
      },

      getActivity: async () => {
        try {
          const { data } = await api.get('/auth/activity');
          return { success: true, activity: data.data || data };
        } catch (error: any) {
          const msg = error.response?.data?.message || 'Error al obtener actividad';
          return { success: false, error: Array.isArray(msg) ? msg.join(', ') : msg };
        }
      },

      refreshAccessToken: async () => {
        const { refreshToken } = get();
        if (!refreshToken) return false;
        try {
          const { data } = await api.post('/auth/refresh', { refreshToken });
          const result = data.data || data;
          const { accessToken, refreshToken: newRefresh } = extractTokens(result);
          syncTokens(accessToken, newRefresh);
          set({ token: accessToken, refreshToken: newRefresh });
          return true;
        } catch {
          clearTokens();
          set({
            user: null,
            token: null,
            refreshToken: null,
            isAuthenticated: false,
          });
          return false;
        }
      },

      getRedirectPath: () => {
        const { user } = get();
        if (!user) return '/login';
        switch (user.role) {
          case 'super_admin':
          case 'admin':
            return '/admin';
          case 'provider':
            return '/proveedor';
          case 'employee':
            return '/academia';
          case 'client':
          default:
            return '/cliente';
        }
      },
    }),
    {
      name: 'auth-storage',
      partialize: (state) => ({
        user: state.user,
        token: state.token,
        refreshToken: state.refreshToken,
        isAuthenticated: state.isAuthenticated,
      }),
    }
  )
);
