import axios from 'axios';

const baseURL = import.meta.env.VITE_API_BASE_URL || '/';

export const api = axios.create({
    baseURL,
    withCredentials: true,
    headers: {
        'X-Requested-With': 'XMLHttpRequest',
        Accept: 'application/json',
    },
});

export function getApiErrorMessage(error, fallback = 'No se pudo completar la solicitud.') {
    const response = error?.response?.data;

    if (response?.message) {
        return response.message;
    }

    const errors = response?.errors;
    if (errors) {
        const firstMessage = Object.values(errors).flat().find(Boolean);
        if (firstMessage) {
            return firstMessage;
        }
    }

    return error?.message || fallback;
}
