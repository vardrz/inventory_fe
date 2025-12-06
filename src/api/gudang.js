import apiClient from './client';

export const gudangAPI = {
    getAll: async () => {
        const response = await apiClient.get('/gudang');
        return response.data;
    },

    search: async (params = {}) => {
        const response = await apiClient.post('/gudang/search', params);
        return response.data;
    },

    getById: async (id) => {
        const response = await apiClient.get(`/gudang/${id}`);
        return response.data;
    },

    create: async (data) => {
        const response = await apiClient.post('/gudang', data);
        return response.data;
    },

    update: async (id, data) => {
        const response = await apiClient.put(`/gudang/${id}`, data);
        return response.data;
    },

    deleteById: async (id) => {
        const response = await apiClient.delete(`/gudang/${id}`);
        return response.data;
    },
};
