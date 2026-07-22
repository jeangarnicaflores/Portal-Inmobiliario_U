import Constants from 'expo-constants';
import { Platform } from 'react-native';

const fallbackBaseUrl = Platform.select({
  android: 'http://10.0.2.2:5000',
  default: 'http://localhost:5000'
});

const expoHostUri = Constants.expoConfig?.hostUri
  || Constants.expoGoConfig?.debuggerHost
  || Constants.manifest?.debuggerHost;

const expoHost = String(expoHostUri || '')
  .replace(/^https?:\/\//, '')
  .split(':')[0];

const detectedLanUrl = expoHost && !['localhost', '127.0.0.1'].includes(expoHost)
  ? `http://${expoHost}:5000`
  : null;

export const DEFAULT_API_URL = process.env.EXPO_PUBLIC_API_URL
  || detectedLanUrl
  || fallbackBaseUrl;

export const normalizeBaseUrl = (value) => String(value || '').trim().replace(/\/$/, '');

const getHttpErrorMessage = (status) => {
  const messages = {
    400: 'Revisa los datos ingresados e intenta nuevamente.',
    401: 'Tu sesión no es válida. Inicia sesión nuevamente.',
    403: 'No tienes permisos para esta acción.',
    404: 'No encontramos lo que buscas.',
    409: 'La información ingresada ya está registrada.',
    429: 'Has realizado demasiadas solicitudes. Intenta nuevamente en unos minutos.'
  };

  if (status >= 500) {
    return 'Algo salió mal de nuestro lado. Intenta de nuevo en unos minutos.';
  }

  return messages[status] || 'No se pudo completar la solicitud. Intenta nuevamente.';
};

const request = async (baseUrl, path, options = {}, token) => {
  const controller = new AbortController();
  const timeout = setTimeout(() => controller.abort(), 12000);

  try {
    const response = await fetch(`${normalizeBaseUrl(baseUrl)}${path}`, {
      ...options,
      signal: controller.signal,
      headers: {
        'Content-Type': 'application/json',
        ...(token ? { Authorization: `Bearer ${token}` } : {}),
        ...(options.headers || {})
      }
    });

    const data = await response.json().catch(() => ({}));
    if (!response.ok) {
      throw new Error(data.message || getHttpErrorMessage(response.status));
    }

    return data;
  } catch (error) {
    if (error.name === 'AbortError') {
      throw new Error('El servidor no respondió a tiempo. Intenta nuevamente.');
    }
    if (
      error instanceof TypeError
      || ['Network request failed', 'Failed to fetch', 'Load failed'].includes(error.message)
    ) {
      throw new Error('No se pudo conectar con el servidor. Revisa tu conexión e intenta nuevamente.');
    }
    throw error;
  } finally {
    clearTimeout(timeout);
  }
};

const json = (method, payload) => ({
  method,
  body: payload === undefined ? undefined : JSON.stringify(payload)
});

export const portalApi = {
  login: (baseUrl, email, password) => request(baseUrl, '/api/auth/login', json('POST', { email, password })),
  register: (baseUrl, payload) => request(baseUrl, '/api/auth/register', json('POST', payload)),
  properties: {
    list: (baseUrl, token) => request(baseUrl, '/api/properties', {}, token),
    get: (baseUrl, token, id) => request(baseUrl, `/api/properties/${id}`, {}, token),
    create: (baseUrl, token, payload) => request(baseUrl, '/api/properties', json('POST', payload), token),
    update: (baseUrl, token, id, payload) => request(baseUrl, `/api/properties/${id}`, json('PUT', payload), token),
    remove: (baseUrl, token, id) => request(baseUrl, `/api/properties/${id}`, { method: 'DELETE' }, token)
  },
  favorites: {
    list: (baseUrl, token) => request(baseUrl, '/api/favorites', {}, token),
    add: (baseUrl, token, propertyId) => request(baseUrl, '/api/favorites', json('POST', { propertyId }), token),
    remove: (baseUrl, token, propertyId) => request(baseUrl, `/api/favorites/${propertyId}`, { method: 'DELETE' }, token)
  },
  consultations: {
    list: (baseUrl, token) => request(baseUrl, '/api/consultations', {}, token),
    create: (baseUrl, token, payload) => request(baseUrl, '/api/consultations', json('POST', payload), token),
    respond: (baseUrl, token, id, response) => request(baseUrl, `/api/consultations/${id}/respond`, json('PATCH', { response }), token),
    updateStatus: (baseUrl, token, id, status) => request(baseUrl, `/api/consultations/${id}/status`, json('PATCH', { status }), token)
  },
  users: {
    deactivateMe: (baseUrl, token, reason) => request(baseUrl, '/api/users/me/deactivate', json('PATCH', { reason }), token)
  }
};
