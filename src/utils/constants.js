export const API_BASE_URL = import.meta.env.VITE_API_BASE_URL || 'http://localhost:8080';

export const TRANSACTION_TYPES = {
    IN: 'in',
    OUT: 'out',
};

export const TRANSACTION_TYPE_LABELS = {
    in: 'Barang Masuk',
    out: 'Barang Keluar',
};
