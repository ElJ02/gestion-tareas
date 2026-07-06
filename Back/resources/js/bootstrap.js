import axios from 'axios';

// Configuracion base para que todas las llamadas usen cookies y JSON. Esto
// habilita el flujo de Sanctum sin repetir encabezados en cada request.
window.axios = axios;
window.axios.defaults.withCredentials = true;
window.axios.defaults.headers.common['X-Requested-With'] = 'XMLHttpRequest';
window.axios.defaults.headers.common['Accept'] = 'application/json';
