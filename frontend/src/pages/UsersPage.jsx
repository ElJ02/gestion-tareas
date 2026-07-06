import { useEffect, useState } from 'react';
import LoadingScreen from '../components/LoadingScreen';
import PageHeader from '../components/PageHeader';
import AccessDeniedCard from '../components/AccessDeniedCard';
import { api, getApiErrorMessage } from '../api/client';
import { getInitials } from '../utils/display';

export default function UsersPage() {
    const [loading, setLoading] = useState(true);
    const [users, setUsers] = useState([]);
    const [error, setError] = useState('');

    useEffect(() => {
        let cancelled = false;

        const loadUsers = async () => {
            try {
                const { data } = await api.get('/api/users');
                if (!cancelled) {
                    setUsers(data.users || []);
                }
            } catch (requestError) {
                if (!cancelled) {
                    setError(getApiErrorMessage(requestError, 'No pudimos cargar los usuarios.'));
                }
            } finally {
                if (!cancelled) {
                    setLoading(false);
                }
            }
        };

        loadUsers();

        return () => {
            cancelled = true;
        };
    }, []);

    if (loading) {
        return <LoadingScreen label="Cargando usuarios..." />;
    }

    if (error) {
        return <AccessDeniedCard title="No pudimos cargar usuarios" message={error} />;
    }

    return (
        <div className="workspace-grid">
            <PageHeader
                eyebrow="Administracion"
                title="Usuarios"
                subtitle="Lista de cuentas disponibles para asignar tareas y revisar trazabilidad."
            />

            <section className="glass-card p-4">
                <div className="table-responsive">
                    <table className="table align-middle mb-0">
                        <thead>
                            <tr>
                                <th>Usuario</th>
                                <th>Roles</th>
                                <th className="text-center">Asignadas</th>
                                <th className="text-center">Creadas</th>
                            </tr>
                        </thead>
                        <tbody>
                            {users.map((user) => (
                                <tr key={user.id}>
                                    <td>
                                        <div className="d-flex align-items-center gap-3">
                                            <span className="avatar-badge">{getInitials(user.name)}</span>
                                            <div>
                                                <strong className="d-block">{user.name}</strong>
                                                <small className="text-secondary">{user.email}</small>
                                            </div>
                                        </div>
                                    </td>
                                    <td>
                                        <div className="d-flex flex-wrap gap-2">
                                            {(user.roles || []).map((role) => (
                                                <span
                                                    key={role}
                                                    className={`badge rounded-pill ${role === 'admin' ? 'text-bg-dark' : 'text-bg-secondary'}`}
                                                >
                                                    {role === 'admin' ? 'Administrador' : 'Estandar'}
                                                </span>
                                            ))}
                                        </div>
                                    </td>
                                    <td className="text-center fw-semibold">{user.assigned_tasks_count ?? 0}</td>
                                    <td className="text-center fw-semibold">{user.created_tasks_count ?? 0}</td>
                                </tr>
                            ))}
                        </tbody>
                    </table>
                </div>
            </section>
        </div>
    );
}
