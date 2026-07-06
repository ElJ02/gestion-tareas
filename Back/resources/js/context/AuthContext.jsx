import { createContext, useContext, useEffect, useMemo, useState } from 'react';
import { api } from '../api/client';

const AuthContext = createContext(null);

export function AuthProvider({ children }) {
    const [user, setUser] = useState(null);
    const [isLoading, setIsLoading] = useState(true);

    useEffect(() => {
        // Si el backend responde 401 en cualquier request, limpiamos la sesion
        // local para no dejar la UI mostrando un usuario que ya no existe.
        const interceptorId = api.interceptors.response.use(
            (response) => response,
            (error) => {
                if (error?.response?.status === 401) {
                    setUser(null);
                }

                return Promise.reject(error);
            },
        );

        return () => {
            api.interceptors.response.eject(interceptorId);
        };
    }, []);

    useEffect(() => {
        let cancelled = false;

        const loadUser = async () => {
            try {
                // Rehidratamos la sesion consultando el endpoint que devuelve la
                // version serializada del usuario autentificado.
                const { data } = await api.get('/api/me');
                if (!cancelled) {
                    setUser(data.user);
                }
            } catch (error) {
                if (!cancelled && error?.response?.status !== 401) {
                    console.error('No se pudo cargar la sesion actual.', error);
                }
            } finally {
                if (!cancelled) {
                    setIsLoading(false);
                }
            }
        };

        loadUser();

        return () => {
            cancelled = true;
        };
    }, []);

    // Antes de iniciar sesion pedimos el cookie CSRF de Sanctum y luego hacemos
    // login por cookie para dejar el navegador listo para llamadas autenticadas.
    const login = async (credentials) => {
        await api.get('/sanctum/csrf-cookie');
        const { data } = await api.post('/login', credentials);
        setUser(data.user);
        return data.user;
    };

    // Cerramos la sesion en el backend y limpiamos el estado local aunque falle
    // la request, para no dejar la UI desincronizada.
    const logout = async () => {
        try {
            await api.post('/logout');
        } finally {
            setUser(null);
        }
    };

    // Utilidad para forzar la recarga del usuario cuando otra accion muta su
    // estado y la SPA necesita reflejarlo.
    const refreshUser = async () => {
        const { data } = await api.get('/api/me');
        setUser(data.user);
        return data.user;
    };

    // Memorizar el valor evita renders innecesarios en toda la arbol de la app.
    const value = useMemo(() => ({
        user,
        isLoading,
        login,
        logout,
        refreshUser,
        setUser,
        isAdmin: Boolean(user?.is_admin),
    }), [user, isLoading]);

    return <AuthContext.Provider value={value}>{children}</AuthContext.Provider>;
}

export function useAuth() {
    const context = useContext(AuthContext);

    if (!context) {
        throw new Error('useAuth debe utilizarse dentro de AuthProvider.');
    }

    return context;
}
