import apiClient from './client';

export const satuanAPI = {
    getAll: async () => {
        const response = await apiClient.get('/satuan');
        return response.data;
    },

    search: async (params = {}) => {
        const response = await apiClient.post('/satuan/search', params);
        return response.data;
    },

    getById: async (id) => {
        const response = await apiClient.get(`/satuan/${id}`);
        return response.data;
    },

    create: async (data) => {
        const response = await apiClient.post('/satuan', data);
        return response.data;
    },

    update: async (id, data) => {
        const response = await apiClient.put(`/satuan/${id}`, data);
        return response.data;
    },

    deleteById: async (id) => {
        const response = await apiClient.delete(`/satuan/${id}`);
        return response.data;
    },
};
