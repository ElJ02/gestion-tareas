import { Navigate, Outlet } from 'react-router-dom';
import LoadingScreen from './LoadingScreen';
import { useAuth } from '../context/AuthContext';

export default function ProtectedRoute() {
    const { user, isLoading } = useAuth();

    if (isLoading) {
        // Mientras rehidratamos la sesion no mostramos contenido protegido.
        return <LoadingScreen label="Validando tu sesion..." />;
    }

    // Si no hay usuario, el flujo de autenticacion vuelve al login.
    return user ? <Outlet /> : <Navigate to="/login" replace />;
}
