import axios from 'axios';

// Cliente HTTP unico. Todas las pantallas reutilizan esta instancia para enviar
// cookies, pedir JSON y mantener una configuracion comun de errores.
export const api = axios.create({
    baseURL: '/',
    withCredentials: true,
    headers: {
        'X-Requested-With': 'XMLHttpRequest',
        Accept: 'application/json',
    },
});

// Normaliza mensajes de error para que la UI muestre texto util aunque el
// backend responda con validation errors, excepciones generales o mensajes planos.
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
