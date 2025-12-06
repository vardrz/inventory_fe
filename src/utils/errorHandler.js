import { toast } from 'react-toastify';

export const handleApiError = (error) => {
    let message = 'Terjadi kesalahan';

    if (error.response) {
        // Server responded with error
        message = error.response.data?.error || error.response.data?.message || message;
    } else if (error.request) {
        // Request made but no response
        message = 'Tidak dapat terhubung ke server';
    } else {
        message = error.message || message;
    }

    toast.error(message);
    return message;
};

export const showSuccess = (message) => {
    toast.success(message);
};

export const showWarning = (message) => {
    toast.warning(message);
};

export const showInfo = (message) => {
    toast.info(message);
};
