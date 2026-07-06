import { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import { api, getApiErrorMessage } from '../api/client';
import AccessDeniedCard from '../components/AccessDeniedCard';
import LoadingScreen from '../components/LoadingScreen';
import PageHeader from '../components/PageHeader';
import TaskCard from '../components/TaskCard';
import { useAuth } from '../context/AuthContext';
import { taskPriorityOptions, taskStatusOptions } from '../utils/taskMeta';

const emptyFilters = {
    search: '',
    status: '',
    priority: '',
};

export default function TasksPage() {
    const { isAdmin } = useAuth();
    const [draftFilters, setDraftFilters] = useState(emptyFilters);
    const [activeFilters, setActiveFilters] = useState(emptyFilters);
    const [loading, setLoading] = useState(true);
    const [tasks, setTasks] = useState([]);
    const [error, setError] = useState('');

    useEffect(() => {
        let cancelled = false;

        const loadTasks = async () => {
            setLoading(true);
            setError('');

            try {
                const { data } = await api.get('/api/tasks', {
                    params: activeFilters,
                });

                if (!cancelled) {
                    setTasks(data.tasks || []);
                }
            } catch (requestError) {
                if (!cancelled) {
                    setError(getApiErrorMessage(requestError, 'No pudimos cargar las tareas.'));
                }
            } finally {
                if (!cancelled) {
                    setLoading(false);
                }
            }
        };

        loadTasks();

        return () => {
            cancelled = true;
        };
    }, [activeFilters]);

    const handleChange = (event) => {
        const { name, value } = event.target;
        setDraftFilters((current) => ({
            ...current,
            [name]: value,
        }));
    };

    const handleSubmit = (event) => {
        event.preventDefault();
        setActiveFilters(draftFilters);
    };

    const handleReset = () => {
        setDraftFilters(emptyFilters);
        setActiveFilters(emptyFilters);
    };

    if (loading) {
        return <LoadingScreen label="Cargando tareas..." />;
    }

    if (error) {
        return <AccessDeniedCard title="No pudimos cargar las tareas" message={error} />;
    }

    return (
        <div className="workspace-grid">
            <PageHeader
                eyebrow="Gestion"
                title="Tareas"
                subtitle="Filtra por estado o prioridad, revisa los asignados y entra a cada tarea para confirmar avances."
                actions={isAdmin ? (
                    <Link to="/tasks/new" className="btn btn-primary btn-lg">
                        Nueva tarea
                    </Link>
                ) : null}
            />

            <section className="form-panel">
                <form className="row g-3 align-items-end" onSubmit={handleSubmit}>
                    <div className="col-lg-5">
                        <label className="form-label" htmlFor="search">Buscar</label>
                        <input
                            id="search"
                            name="search"
                            className="form-control"
                            placeholder="Titulo o descripcion"
                            value={draftFilters.search}
                            onChange={handleChange}
                        />
                    </div>

                    <div className="col-sm-6 col-lg-3">
                        <label className="form-label" htmlFor="status">Estado</label>
                        <select
                            id="status"
                            name="status"
                            className="form-select"
                            value={draftFilters.status}
                            onChange={handleChange}
                        >
                            <option value="">Todos</option>
                            {taskStatusOptions.map((option) => (
                                <option key={option.value} value={option.value}>
                                    {option.label}
                                </option>
                            ))}
                        </select>
                    </div>

                    <div className="col-sm-6 col-lg-3">
                        <label className="form-label" htmlFor="priority">Prioridad</label>
                        <select
                            id="priority"
                            name="priority"
                            className="form-select"
                            value={draftFilters.priority}
                            onChange={handleChange}
                        >
                            <option value="">Todas</option>
                            {taskPriorityOptions.map((option) => (
                                <option key={option.value} value={option.value}>
                                    {option.label}
                                </option>
                            ))}
                        </select>
                    </div>

                    <div className="col-12 d-flex flex-wrap gap-2">
                        <button type="submit" className="btn btn-primary">
                            Aplicar filtros
                        </button>
                        <button type="button" className="btn btn-outline-secondary" onClick={handleReset}>
                            Limpiar
                        </button>
                    </div>
                </form>
            </section>

            {tasks.length ? (
                <div className="row g-3">
                    {tasks.map((task) => (
                        <div key={task.id} className="col-xl-6">
                            <TaskCard task={task} />
                        </div>
                    ))}
                </div>
            ) : (
                <div className="empty-state">
                    <p className="page-title mb-2">No hay tareas que coincidan con el filtro.</p>
                    <p className="page-subtitle mb-0">Proba limpiar los filtros o crear una nueva tarea si sos administrador.</p>
                </div>
            )}
        </div>
    );
}
