(function (global) {
    const API_BASE_KEY = 'portal_api_base_url';
    const SESSION_KEY = 'portal_session';

    const getBaseUrl = () => {
        return localStorage.getItem(API_BASE_KEY) || `${window.location.origin}`;
    };

    const setBaseUrl = (value) => {
        localStorage.setItem(API_BASE_KEY, value.replace(/\/$/, ''));
    };

    const getSession = () => {
        try {
            return JSON.parse(localStorage.getItem(SESSION_KEY)) || null;
        } catch (error) {
            return null;
        }
    };

    const saveSession = (session) => {
        localStorage.setItem(SESSION_KEY, JSON.stringify(session));
    };

    const clearSession = () => {
        localStorage.removeItem(SESSION_KEY);
    };

    const request = async (path, options = {}) => {
        const session = getSession();
        const headers = {
            'Content-Type': 'application/json',
            ...(options.headers || {})
        };

        if (session?.token) {
            headers.Authorization = `Bearer ${session.token}`;
        }

        const response = await fetch(`${getBaseUrl()}${path}`, {
            ...options,
            headers
        });

        const data = await response.json().catch(() => ({}));

        if (!response.ok) {
            throw new Error(data.message || 'Request failed');
        }

        return data;
    };

    const login = async (email, password) => {
        const data = await request('/api/auth/login', {
            method: 'POST',
            body: JSON.stringify({ email, password })
        });

        const session = {
            token: data.token,
            user: data.user,
            role: data.role
        };

        saveSession(session);
        return session;
    };

    const registerClient = async (payload) => {
        const data = await request('/api/auth/register', {
            method: 'POST',
            body: JSON.stringify(payload)
        });

        const session = {
            token: data.token,
            user: data.client,
            role: 'Client'
        };

        saveSession(session);
        return session;
    };

    global.PortalApi = {
        getBaseUrl,
        setBaseUrl,
        getSession,
        saveSession,
        clearSession,
        request,
        login,
        registerClient,
        properties: {
            list: () => request('/api/properties'),
            create: (payload) => request('/api/properties', { method: 'POST', body: JSON.stringify(payload) }),
            update: (id, payload) => request(`/api/properties/${id}`, { method: 'PUT', body: JSON.stringify(payload) }),
            remove: (id) => request(`/api/properties/${id}`, { method: 'DELETE' })
        },
        favorites: {
            list: () => request('/api/favorites'),
            add: (propertyId) => request('/api/favorites', { method: 'POST', body: JSON.stringify({ propertyId }) }),
            remove: (propertyId) => request(`/api/favorites/${propertyId}`, { method: 'DELETE' })
        },
        consultations: {
            list: () => request('/api/consultations'),
            create: (payload) => request('/api/consultations', { method: 'POST', body: JSON.stringify(payload) }),
            respond: (id, response) => request(`/api/consultations/${id}/respond`, { method: 'PATCH', body: JSON.stringify({ response }) }),
            updateStatus: (id, status) => request(`/api/consultations/${id}/status`, { method: 'PATCH', body: JSON.stringify({ status }) })
        },
        agencies: {
            list: () => request('/api/agencies'),
            create: (payload) => request('/api/agencies', { method: 'POST', body: JSON.stringify(payload) }),
            update: (id, payload) => request(`/api/agencies/${id}`, { method: 'PUT', body: JSON.stringify(payload) }),
            remove: (id) => request(`/api/agencies/${id}`, { method: 'DELETE' })
        },
        users: {
            list: () => request('/api/users'),
            deactivateMe: (reason) => request('/api/users/me/deactivate', { method: 'PATCH', body: JSON.stringify({ reason }) })
        },
        accountDeletion: {
            create: (payload) => request('/api/account-deletion-requests', { method: 'POST', body: JSON.stringify(payload) }),
            list: () => request('/api/account-deletion-requests'),
            update: (id, status) => request(`/api/account-deletion-requests/${id}`, { method: 'PATCH', body: JSON.stringify({ status }) })
        },
        admin: {
            moderators: () => request('/api/admin/moderators')
        }
    };
})(window);
