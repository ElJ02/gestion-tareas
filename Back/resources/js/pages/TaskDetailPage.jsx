import { useEffect, useMemo, useState } from 'react';
import { Link, useNavigate, useParams } from 'react-router-dom';
import { api, getApiErrorMessage } from '../api/client';
import AccessDeniedCard from '../components/AccessDeniedCard';
import LoadingScreen from '../components/LoadingScreen';
import PageHeader from '../components/PageHeader';
import PriorityPill from '../components/PriorityPill';
import StatusPill from '../components/StatusPill';
import { formatDateTime, getInitials } from '../utils/display';
import { useAuth } from '../context/AuthContext';

export default function TaskDetailPage() {
    const { taskId } = useParams();
    const navigate = useNavigate();
    const { user } = useAuth();
    const [loading, setLoading] = useState(true);
    const [task, setTask] = useState(null);
    const [error, setError] = useState('');
    const [actionError, setActionError] = useState('');
    const [actionLoading, setActionLoading] = useState(false);

    // Al cambiar el id de ruta, pedimos el detalle completo de la tarea con
    // sus relaciones y resolvemos errores de permiso o inexistencia.
    useEffect(() => {
        let cancelled = false;

        const loadTask = async () => {
            setLoading(true);
            setError('');

            try {
                const { data } = await api.get(`/api/tasks/${taskId}`);
                if (!cancelled) {
                    setTask(data.task);
                }
            } catch (requestError) {
                if (!cancelled) {
                    const status = requestError?.response?.status;
                    if (status === 403) {
                        setError('forbidden');
                    } else if (status === 404) {
                        setError('not-found');
                    } else {
                        setError(getApiErrorMessage(requestError, 'No pudimos cargar la tarea.'));
                    }
                }
            } finally {
                if (!cancelled) {
                    setLoading(false);
                }
            }
        };

        loadTask();

        return () => {
            cancelled = true;
        };
    }, [taskId]);

    // Identifica la asignacion del usuario actual para saber si puede confirmar
    // su parte o revertir una confirmacion ya hecha.
    const myAssignment = useMemo(() => {
        if (!task || !user) {
            return null;
        }

        return task.assigned_users?.find((assignedUser) => assignedUser.id === user.id) || null;
    }, [task, user]);

    // Reutilizamos la misma funcion para confirmar y desconfirmar sin duplicar
    // el manejo de estado de carga y errores.
    const handleAction = async (endpoint, method = 'post') => {
        setActionLoading(true);
        setActionError('');

        try {
            const response = await api.request({
                url: endpoint,
                method,
            });

            if (response.data?.task) {
                setTask(response.data.task);
            }
        } catch (requestError) {
            setActionError(getApiErrorMessage(requestError, 'No pudimos actualizar la confirmacion.'));
        } finally {
            setActionLoading(false);
        }
    };

    // El borrado navega de vuelta al listado cuando el backend confirma la baja.
    const handleDelete = async () => {
        if (!window.confirm('¿Seguro que queres eliminar esta tarea?')) {
            return;
        }

        setActionLoading(true);
        setActionError('');

        try {
            await api.delete(`/api/tasks/${taskId}`);
            navigate('/tasks', { replace: true });
        } catch (requestError) {
            setActionError(getApiErrorMessage(requestError, 'No pudimos eliminar la tarea.'));
        } finally {
            setActionLoading(false);
        }
    };

    if (loading) {
        return <LoadingScreen label="Cargando detalle de la tarea..." />;
    }

    if (error === 'forbidden') {
        return <AccessDeniedCard title="No puedes ver esta tarea" message="Solo los usuarios asignados pueden acceder al detalle." />;
    }

    if (error === 'not-found') {
        return (
            <div className="empty-state">
                <p className="page-title mb-2">La tarea no existe</p>
                <p className="page-subtitle mb-4">Puede que haya sido eliminada o que el enlace sea incorrecto.</p>
                <Link to="/tasks" className="btn btn-primary">
                    Volver a tareas
                </Link>
            </div>
        );
    }

    if (error) {
        return <AccessDeniedCard title="No pudimos abrir la tarea" message={error} />;
    }

    // A partir del JSON de API armamos todos los derivados visuales de la vista.
    const assignedUsers = task.assigned_users || [];
    const confirmedUsers = task.confirmed_users_count || 0;
    const progress = assignedUsers.length ? Math.round((confirmedUsers / assignedUsers.length) * 100) : 0;
    const canConfirm = task.can?.confirm;
    const canEdit = task.can?.edit;
    const canDelete = task.can?.delete;
    const canManageAssignments = task.can?.manage_assignments;
    const isConfirmedByMe = Boolean(myAssignment?.confirmed_at);

    return (
        <div className="workspace-grid">
            {actionError ? <div className="alert alert-danger">{actionError}</div> : null}

            <PageHeader
                eyebrow="Detalle"
                title={task.title}
                subtitle="Revisa el avance, confirma tu parte o actualiza la tarea segun tu rol."
                actions={(
                    <>
                        <Link to="/tasks" className="btn btn-outline-secondary">
                            Volver
                        </Link>
                        {canEdit ? (
                            <Link to={`/tasks/${task.id}/edit`} className="btn btn-primary">
                                Editar
                            </Link>
                        ) : null}
                        {canDelete ? (
                            <button type="button" className="btn btn-danger" onClick={handleDelete} disabled={actionLoading}>
                                Eliminar
                            </button>
                        ) : null}
                    </>
                )}
            />

            <div className="row g-3">
                <div className="col-lg-8">
                    {/* Bloque principal con descripcion, autor y metadatos de la tarea. */}
                    <article className="glass-card p-4 h-100">
                        <div className="d-flex flex-wrap gap-2 mb-3">
                            <StatusPill value={task.status.value || task.status} />
                            <PriorityPill value={task.priority.value || task.priority} />
                            {canManageAssignments ? <span className="badge rounded-pill text-bg-dark">Admin</span> : null}
                        </div>

                        <p className="page-eyebrow">Descripcion</p>
                        <p className="lead mb-4">{task.description || 'Sin descripcion cargada.'}</p>

                        <div className="row g-3">
                            <div className="col-sm-6">
                                <div className="form-panel h-100">
                                    <p className="page-eyebrow">Creada por</p>
                                    <strong className="d-block">{task.created_by?.name || 'Sin autor'}</strong>
                                    <small className="text-secondary">{formatDateTime(task.created_at)}</small>
                                </div>
                            </div>
                            <div className="col-sm-6">
                                <div className="form-panel h-100">
                                    <p className="page-eyebrow">Ultima actualizacion</p>
                                    <strong className="d-block">{formatDateTime(task.updated_at)}</strong>
                                    <small className="text-secondary">{confirmedUsers} de {assignedUsers.length} confirmaciones</small>
                                </div>
                            </div>
                        </div>
                    </article>
                </div>

                <div className="col-lg-4">
                    {/* Columna lateral con avance total, acciones personales y lista
                        de usuarios asignados. */}
                    <div className="glass-card p-4 h-100">
                        <p className="page-eyebrow">Avance</p>
                        <h2 className="page-title mb-3">{progress}% completado</h2>

                        {/* La barra de progreso refleja la cantidad de confirmaciones
                            sobre el total de usuarios asignados. */}
                        <div className="progress mb-4" role="progressbar" aria-valuenow={progress} aria-valuemin="0" aria-valuemax="100">
                            <div className="progress-bar" style={{ width: `${progress}%` }} />
                        </div>

                        <p className="page-subtitle mb-4">
                            El sistema solo marca una tarea como completada cuando todas las personas asignadas
                            confirmaron su parte.
                        </p>

                        <div className="d-grid gap-2 mb-4">
                            {canConfirm ? (
                                isConfirmedByMe ? (
                                    <button
                                        type="button"
                                        className="btn btn-outline-warning"
                                        disabled={actionLoading}
                                        onClick={() => handleAction(`/api/tasks/${task.id}/confirm`, 'delete')}
                                    >
                                        Revertir mi confirmacion
                                    </button>
                                ) : (
                                    <button
                                        type="button"
                                        className="btn btn-success"
                                        disabled={actionLoading}
                                        onClick={() => handleAction(`/api/tasks/${task.id}/confirm`, 'post')}
                                    >
                                        Confirmar mi parte
                                    </button>
                                )
                            ) : null}
                        </div>

                        <p className="page-eyebrow">Asignados</p>
                        {/* Cada fila del listado muestra el estado de confirmacion de
                            un usuario sobre la tarea actual. */}
                        <div className="d-grid gap-2">
                            {assignedUsers.map((assignedUser) => (
                                <div key={assignedUser.id} className="person-chip justify-content-between">
                                    <span className="d-flex align-items-center gap-2">
                                        <span className="avatar-badge">{getInitials(assignedUser.name)}</span>
                                        <span>
                                            <strong className="d-block">{assignedUser.name}</strong>
                                            <small className="text-secondary">{assignedUser.email}</small>
                                        </span>
                                    </span>
                                    {assignedUser.confirmed_at ? (
                                        <span className="badge rounded-pill text-bg-success">Confirmado</span>
                                    ) : (
                                        <span className="badge rounded-pill text-bg-secondary">Pendiente</span>
                                    )}
                                </div>
                            ))}
                        </div>
                    </div>
                </div>
            </div>
        </div>
    );
}
