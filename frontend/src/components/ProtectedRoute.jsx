import { Navigate, Outlet } from 'react-router-dom';
import LoadingScreen from './LoadingScreen';
import { useAuth } from '../context/AuthContext';

export default function ProtectedRoute() {
    const { user, isLoading } = useAuth();

    if (isLoading) {
        return <LoadingScreen label="Validando tu sesion..." />;
    }

    return user ? <Outlet /> : <Navigate to="/login" replace />;
}
