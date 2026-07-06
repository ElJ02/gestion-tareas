import { Outlet } from 'react-router-dom';
import AccessDeniedCard from './AccessDeniedCard';
import LoadingScreen from './LoadingScreen';
import { useAuth } from '../context/AuthContext';

export default function RequireAdmin() {
    const { user, isLoading, isAdmin } = useAuth();

    if (isLoading) {
        // El estado de permisos depende de la sesion ya cargada.
        return <LoadingScreen label="Revisando permisos..." />;
    }

    if (!user || !isAdmin) {
        // La vista de denegacion evita que el usuario quede sin contexto.
        return (
            <AccessDeniedCard
                title="Solo administradores"
                message="Esta accion esta reservada para usuarios con rol de administrador."
            />
        );
    }

    return <Outlet />;
}
