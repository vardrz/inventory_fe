import apiClient from './client';

export const productAPI = {
    getAll: async () => {
        const response = await apiClient.get('/product');
        return response.data;
    },

    search: async (params = {}) => {
        const response = await apiClient.post('/product/search', params);
        return response.data;
    },

    getById: async (id) => {
        const response = await apiClient.get(`/product/${id}`);
        return response.data;
    },

    create: async (data) => {
        // Support both JSON and FormData
        const config = data instanceof FormData ? {
            headers: { 'Content-Type': 'multipart/form-data' }
        } : {};
        const response = await apiClient.post('/product', data, config);
        return response.data;
    },

    update: async (id, data) => {
        // Support both JSON and FormData
        const config = data instanceof FormData ? {
            headers: { 'Content-Type': 'multipart/form-data' }
        } : {};
        const response = await apiClient.put(`/product/${id}`, data, config);
        return response.data;
    },

    deleteById: async (id) => {
        const response = await apiClient.delete(`/product/${id}`);
        return response.data;
    },
};
