import { useEffect, useMemo, useState } from 'react';
import { Link, useNavigate, useParams } from 'react-router-dom';
import { api, getApiErrorMessage } from '../api/client';
import AccessDeniedCard from '../components/AccessDeniedCard';
import LoadingScreen from '../components/LoadingScreen';
import PageHeader from '../components/PageHeader';
import { useAuth } from '../context/AuthContext';
import { taskPriorityOptions } from '../utils/taskMeta';

const blankForm = {
    title: '',
    description: '',
    priority: 'medium',
    assigned_user_ids: [],
};

export default function TaskFormPage({ mode }) {
    const isCreate = mode === 'create';
    const { taskId } = useParams();
    const navigate = useNavigate();
    const { isAdmin } = useAuth();
    const [loading, setLoading] = useState(true);
    const [saving, setSaving] = useState(false);
    const [task, setTask] = useState(null);
    const [users, setUsers] = useState([]);
    const [form, setForm] = useState(blankForm);
    const [error, setError] = useState('');
    const [validationErrors, setValidationErrors] = useState({});

    const canManageAssignments = useMemo(() => isAdmin || task?.can?.manage_assignments, [isAdmin, task]);
    const canEditTask = useMemo(() => (isCreate ? isAdmin : (task?.can?.edit ?? false)), [isCreate, isAdmin, task]);

    useEffect(() => {
        let cancelled = false;

        const loadData = async () => {
            setLoading(true);
            setError('');

            const requests = [];

            if (!isCreate) {
                requests.push({
                    key: 'task',
                    promise: api.get(`/api/tasks/${taskId}`),
                });
            }

            if (isAdmin) {
                requests.push({
                    key: 'users',
                    promise: api.get('/api/users'),
                });
            }

            const results = await Promise.allSettled(requests.map((request) => request.promise));

            if (!cancelled) {
                results.forEach((result, index) => {
                    const request = requests[index];

                    if (result.status === 'fulfilled') {
                        if (request.key === 'task' && result.value?.data?.task) {
                            const loadedTask = result.value.data.task;
                            setTask(loadedTask);
                            setForm({
                                title: loadedTask.title || '',
                                description: loadedTask.description || '',
                                priority: loadedTask.priority?.value || loadedTask.priority || 'medium',
                                assigned_user_ids: loadedTask.assigned_users?.map((assignedUser) => assignedUser.id) || [],
                            });
                        }

                        if (request.key === 'users' && result.value?.data?.users) {
                            setUsers(result.value.data.users);
                        }
                    } else {
                        const fallback = request.key === 'task'
                            ? 'No pudimos cargar la tarea.'
                            : 'No pudimos cargar los usuarios.';
                        setError((current) => current || getApiErrorMessage(result.reason, fallback));
                    }
                });
            }

            if (!cancelled) {
                setLoading(false);
            }
        };

        loadData();

        return () => {
            cancelled = true;
        };
    }, [isAdmin, isCreate, taskId]);

    if (loading) {
        return <LoadingScreen label="Preparando formulario..." />;
    }

    if (error && !task && !isCreate) {
        return <AccessDeniedCard title="No pudimos cargar la tarea" message={error} />;
    }

    if (error && isCreate) {
        return <AccessDeniedCard title="No pudimos cargar el formulario" message={error} />;
    }

    if (!canEditTask) {
        return (
            <AccessDeniedCard
                title="No puedes editar esta tarea"
                message="Solo los usuarios asignados o el administrador pueden modificar esta tarea."
            />
        );
    }

    const handleChange = (event) => {
        const { name, value, type, checked } = event.target;
        setForm((current) => ({
            ...current,
            [name]: type === 'checkbox'
                ? checked
                : value,
        }));
    };

    const toggleAssignee = (userId) => {
        setForm((current) => {
            const exists = current.assigned_user_ids.includes(userId);

            return {
                ...current,
                assigned_user_ids: exists
                    ? current.assigned_user_ids.filter((currentId) => currentId !== userId)
                    : [...current.assigned_user_ids, userId],
            };
        });
    };

    const handleSubmit = async (event) => {
        event.preventDefault();
        setSaving(true);
        setError('');
        setValidationErrors({});

        const payload = {
            title: form.title,
            description: form.description,
            priority: form.priority,
        };

        if (canManageAssignments) {
            payload.assigned_user_ids = form.assigned_user_ids;
        }

        try {
            const response = isCreate
                ? await api.post('/api/tasks', payload)
                : await api.put(`/api/tasks/${taskId}`, payload);

            const updatedTask = response.data.task;
            navigate(`/tasks/${updatedTask.id}`, { replace: true });
        } catch (requestError) {
            const responseErrors = requestError?.response?.data?.errors || {};
            setValidationErrors(responseErrors);
            setError(getApiErrorMessage(requestError, 'No pudimos guardar la tarea.'));
        } finally {
            setSaving(false);
        }
    };

    return (
        <div className="workspace-grid">
            <PageHeader
                eyebrow={isCreate ? 'Nueva tarea' : 'Edicion'}
                title={isCreate ? 'Crear tarea' : `Editar tarea #${taskId}`}
                subtitle="Define titulo, prioridad y usuarios asignados. Las confirmaciones siguen viviendo en el flujo de la tarea."
                actions={(
                    <Link to={isCreate ? '/tasks' : `/tasks/${taskId}`} className="btn btn-outline-secondary">
                        Cancelar
                    </Link>
                )}
            />

            {error ? <div className="alert alert-danger">{error}</div> : null}

            <form className="form-panel" onSubmit={handleSubmit}>
                <div className="row g-4">
                    <div className="col-lg-7">
                        <div className="d-grid gap-3">
                            <div>
                                <label className="form-label" htmlFor="title">Titulo</label>
                                <input
                                    id="title"
                                    name="title"
                                    className="form-control"
                                    value={form.title}
                                    onChange={handleChange}
                                    required
                                />
                                {validationErrors.title ? <div className="text-danger small mt-1">{validationErrors.title[0]}</div> : null}
                            </div>

                            <div>
                                <label className="form-label" htmlFor="description">Descripcion</label>
                                <textarea
                                    id="description"
                                    name="description"
                                    className="form-control"
                                    rows="7"
                                    value={form.description}
                                    onChange={handleChange}
                                />
                                {validationErrors.description ? <div className="text-danger small mt-1">{validationErrors.description[0]}</div> : null}
                            </div>

                            <div>
                                <label className="form-label" htmlFor="priority">Prioridad</label>
                                <select
                                    id="priority"
                                    name="priority"
                                    className="form-select"
                                    value={form.priority}
                                    onChange={handleChange}
                                >
                                    {taskPriorityOptions.map((option) => (
                                        <option key={option.value} value={option.value}>
                                            {option.label}
                                        </option>
                                    ))}
                                </select>
                                {validationErrors.priority ? <div className="text-danger small mt-1">{validationErrors.priority[0]}</div> : null}
                            </div>
                        </div>
                    </div>

                    <div className="col-lg-5">
                        <div className="glass-card p-4 h-100">
                            <p className="page-eyebrow">Asignaciones</p>
                            <h2 className="page-title mb-2">Usuarios vinculados</h2>
                            <p className="page-subtitle mb-4">
                                {canManageAssignments
                                    ? 'Marca uno o mas usuarios. Si alguno ya habia confirmado su parte, se mantiene la confirmacion.'
                                    : 'No podes modificar la asignacion. Solo revisa los datos generales de la tarea.'}
                            </p>

                            {canManageAssignments ? (
                                <div className="d-grid gap-2">
                                    {users.map((user) => (
                                        <label key={user.id} className="person-chip justify-content-between align-items-center">
                                            <span className="d-flex align-items-center gap-2">
                                                <input
                                                    className="form-check-input m-0"
                                                    type="checkbox"
                                                    checked={form.assigned_user_ids.includes(user.id)}
                                                    onChange={() => toggleAssignee(user.id)}
                                                />
                                                <span>
                                                    <strong className="d-block">{user.name}</strong>
                                                    <small className="text-secondary">{user.email}</small>
                                                </span>
                                            </span>
                                            {user.is_admin ? <span className="badge rounded-pill text-bg-dark">Admin</span> : null}
                                        </label>
                                    ))}
                                    {validationErrors.assigned_user_ids ? (
                                        <div className="text-danger small mt-1">{validationErrors.assigned_user_ids[0]}</div>
                                    ) : null}
                                    {users.length === 0 ? (
                                        <div className="empty-state">
                                            <p className="mb-0">No hay usuarios disponibles para asignar.</p>
                                        </div>
                                    ) : null}
                                </div>
                            ) : (
                                <div className="empty-state">
                                    <p className="mb-0">Esta tarea no permite modificar asignaciones desde este perfil.</p>
                                </div>
                            )}
                        </div>
                    </div>
                </div>

                <div className="d-flex flex-wrap justify-content-end gap-2 mt-4">
                    <Link to={isCreate ? '/tasks' : `/tasks/${taskId}`} className="btn btn-outline-secondary">
                        Cancelar
                    </Link>
                    <button type="submit" className="btn btn-primary" disabled={saving}>
                        {saving ? 'Guardando...' : isCreate ? 'Crear tarea' : 'Guardar cambios'}
                    </button>
                </div>
            </form>
        </div>
    );
}
