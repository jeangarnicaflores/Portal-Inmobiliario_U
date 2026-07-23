import * as SecureStore from 'expo-secure-store';
import { createContext, useContext, useEffect, useMemo, useState } from 'react';
import { DEFAULT_API_URL, normalizeBaseUrl, portalApi } from '../api/client';

const SESSION_KEY = 'portal_mobile_session';
const API_URL_KEY = 'portal_mobile_api_url';
const MOBILE_ROLES = ['Client', 'Agent'];

const AuthContext = createContext(null);

export function AuthProvider({ children }) {
  const [session, setSession] = useState(null);
  const [apiBaseUrl, setApiBaseUrlState] = useState(DEFAULT_API_URL);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const restore = async () => {
      try {
        const [storedSession, storedApiUrl] = await Promise.all([
          SecureStore.getItemAsync(SESSION_KEY),
          SecureStore.getItemAsync(API_URL_KEY)
        ]);
        if (storedSession) setSession(JSON.parse(storedSession));
        if (storedApiUrl) setApiBaseUrlState(storedApiUrl);
      } catch (error) {
        await SecureStore.deleteItemAsync(SESSION_KEY);
      } finally {
        setLoading(false);
      }
    };

    restore();
  }, []);

  const persistSession = async (nextSession) => {
    setSession(nextSession);
    await SecureStore.setItemAsync(SESSION_KEY, JSON.stringify(nextSession));
  };

  const setApiBaseUrl = async (value) => {
    const normalized = normalizeBaseUrl(value);
    if (!/^https?:\/\//i.test(normalized)) {
      throw new Error('La URL debe comenzar con http:// o https://');
    }
    setApiBaseUrlState(normalized);
    await SecureStore.setItemAsync(API_URL_KEY, normalized);
    return normalized;
  };

  const login = async ({ email, password, serverUrl }) => {
    const selectedUrl = await setApiBaseUrl(serverUrl || apiBaseUrl);
    const data = await portalApi.login(selectedUrl, email.trim().toLowerCase(), password);
    if (!MOBILE_ROLES.includes(data.role)) {
      throw new Error('Este rol debe ingresar desde la plataforma web');
    }
    const nextSession = { token: data.token, user: data.user, role: data.role };
    await persistSession(nextSession);
    return nextSession;
  };

  const register = async ({ serverUrl, ...payload }) => {
    const selectedUrl = await setApiBaseUrl(serverUrl || apiBaseUrl);
    const data = await portalApi.register(selectedUrl, {
      ...payload,
      email: payload.email.trim().toLowerCase()
    });
    const nextSession = { token: data.token, user: data.client, role: 'Client' };
    await persistSession(nextSession);
    return nextSession;
  };

  const logout = async () => {
    setSession(null);
    await SecureStore.deleteItemAsync(SESSION_KEY);
  };

  const value = useMemo(() => ({
    session,
    apiBaseUrl,
    loading,
    login,
    register,
    logout,
    setApiBaseUrl
  }), [session, apiBaseUrl, loading]);

  return <AuthContext.Provider value={value}>{children}</AuthContext.Provider>;
}

export const useAuth = () => {
  const value = useContext(AuthContext);
  if (!value) throw new Error('useAuth debe usarse dentro de AuthProvider');
  return value;
};
