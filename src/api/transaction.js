import apiClient from './client';

export const transactionAPI = {
    getAll: async () => {
        const response = await apiClient.get('/transaction');
        return response.data;
    },

    search: async (params = {}) => {
        const response = await apiClient.post('/transaction/search', params);
        return response.data;
    },

    getById: async (id) => {
        const response = await apiClient.get(`/transaction/${id}`);
        return response.data;
    },

    getByProduct: async (productId) => {
        const response = await apiClient.get(`/transaction/product/${productId}`);
        return response.data;
    },

    create: async (data) => {
        const response = await apiClient.post('/transaction', data);
        return response.data;
    },

    export: async (params = {}) => {
        const response = await apiClient.post('/transaction/export', params, {
            responseType: 'blob',
        });
        return response;
    },
};
