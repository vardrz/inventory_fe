import moment from 'moment';

export const formatDate = (date, format = 'DD/MM/YYYY') => {
    if (!date) return '-';
    return moment(date).format(format);
};

export const formatDateTime = (date, format = 'DD/MM/YYYY HH:mm') => {
    if (!date) return '-';
    return moment(date).format(format);
};

export const formatDateTimeForAPI = (date) => {
    if (!date) return null;
    return moment(date).toISOString();
};

export const parseDate = (dateString) => {
    return moment(dateString);
};

export const getCurrentDateTime = () => {
    return moment().toISOString();
};

export const formatDateForInput = (date) => {
    if (!date) return '';
    return moment(date).format('YYYY-MM-DDTHH:mm');
};
