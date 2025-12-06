import apiClient from './client';

export const supplierAPI = {
    getAll: async () => {
        const response = await apiClient.get('/supplier');
        return response.data;
    },

    search: async (params = {}) => {
        const response = await apiClient.post('/supplier/search', params);
        return response.data;
    },

    getById: async (id) => {
        const response = await apiClient.get(`/supplier/${id}`);
        return response.data;
    },

    create: async (data) => {
        const response = await apiClient.post('/supplier', data);
        return response.data;
    },

    update: async (id, data) => {
        const response = await apiClient.put(`/supplier/${id}`, data);
        return response.data;
    },

    deleteById: async (id) => {
        const response = await apiClient.delete(`/supplier/${id}`);
        return response.data;
    },
};
