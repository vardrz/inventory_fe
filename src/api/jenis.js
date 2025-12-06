import apiClient from './client';

export const jenisAPI = {
    getAll: async () => {
        const response = await apiClient.get('/jenis');
        return response.data;
    },

    search: async (params = {}) => {
        const response = await apiClient.post('/jenis/search', params);
        return response.data;
    },

    getById: async (id) => {
        const response = await apiClient.get(`/jenis/${id}`);
        return response.data;
    },

    create: async (data) => {
        const response = await apiClient.post('/jenis', data);
        return response.data;
    },

    update: async (id, data) => {
        const response = await apiClient.put(`/jenis/${id}`, data);
        return response.data;
    },

    deleteById: async (id) => {
        const response = await apiClient.delete(`/jenis/${id}`);
        return response.data;
    },
};
