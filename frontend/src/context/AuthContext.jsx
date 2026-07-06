import { createContext, useContext, useEffect, useMemo, useState } from 'react';
import { api } from '../api/client';

const AuthContext = createContext(null);

export function AuthProvider({ children }) {
    const [user, setUser] = useState(null);
    const [isLoading, setIsLoading] = useState(true);

    useEffect(() => {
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

    const login = async (credentials) => {
        await api.get('/sanctum/csrf-cookie');
        const { data } = await api.post('/login', credentials);
        setUser(data.user);
        return data.user;
    };

    const logout = async () => {
        try {
            await api.post('/logout');
        } finally {
            setUser(null);
        }
    };

    const refreshUser = async () => {
        const { data } = await api.get('/api/me');
        setUser(data.user);
        return data.user;
    };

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
