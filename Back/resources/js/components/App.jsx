import { Route, Routes } from 'react-router-dom';
import AppShell from './AppShell';
import ProtectedRoute from './ProtectedRoute';
import RequireAdmin from './RequireAdmin';
import LoginPage from '../pages/LoginPage';
import DashboardPage from '../pages/DashboardPage';
import TasksPage from '../pages/TasksPage';
import TaskDetailPage from '../pages/TaskDetailPage';
import TaskFormPage from '../pages/TaskFormPage';
import UsersPage from '../pages/UsersPage';
import NotFoundPage from '../pages/NotFoundPage';

export default function App() {
    return (
        <Routes>
            {/* Ruta publica de acceso. Desde aqui se monta la sesion y se rehidrata
                el usuario antes de entrar al resto de la app. */}
            <Route path="/login" element={<LoginPage />} />

            {/* Todo el resto requiere usuario autentificado. */}
            <Route element={<ProtectedRoute />}>
                {/* El shell comparte navegacion, topbar y layout entre pantallas. */}
                <Route element={<AppShell />}>
                    <Route index element={<DashboardPage />} />
                    <Route path="tasks" element={<TasksPage />} />
                    <Route path="tasks/:taskId" element={<TaskDetailPage />} />
                    <Route path="tasks/:taskId/edit" element={<TaskFormPage mode="edit" />} />

                    {/* Secciones reservadas a administradores. */}
                    <Route element={<RequireAdmin />}>
                        <Route path="tasks/new" element={<TaskFormPage mode="create" />} />
                        <Route path="users" element={<UsersPage />} />
                    </Route>
                </Route>
            </Route>

            <Route path="*" element={<NotFoundPage />} />
        </Routes>
    );
}
