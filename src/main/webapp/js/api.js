/* ============================================
   ShopZone - API Utility Module
   ============================================ */

/* Context path — change this if you deploy under a different name */
const BASE = '/shopzone';

const API = {
    baseUrl: BASE,

    async request(url, options = {}) {
        const config = {
            headers: {
                'Content-Type': 'application/json',
            },
            credentials: 'include',
            ...options,
        };

        if (config.body && typeof config.body === 'object') {
            config.body = JSON.stringify(config.body);
        }

        try {
            const response = await fetch(`${this.baseUrl}${url}`, config);

            if (response.status === 401) {
                const path = window.location.pathname;
                if (!path.includes('/auth/')) {
                    window.location.href = BASE + '/pages/auth/login.html';
                }
                throw new Error('Unauthorized');
            }

            if (response.status === 403) {
                throw new Error('Forbidden: You do not have permission');
            }

            if (response.status === 204) {
                return { success: true };
            }

            const data = await response.json();

            if (!response.ok) {
                throw new Error(data.message || data.error || `Request failed with status ${response.status}`);
            }

            return data;
        } catch (error) {
            if (error.name === 'TypeError' && error.message === 'Failed to fetch') {
                throw new Error('Network error. Please check your connection.');
            }
            throw error;
        }
    },

    async get(url) {
        return this.request(url, { method: 'GET' });
    },

    async post(url, data) {
        return this.request(url, {
            method: 'POST',
            body: data,
        });
    },

    async put(url, data) {
        return this.request(url, {
            method: 'PUT',
            body: data,
        });
    },

    async delete(url) {
        return this.request(url, { method: 'DELETE' });
    },
};
