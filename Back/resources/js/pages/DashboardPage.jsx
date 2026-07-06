import { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import { api } from '../api/client';
import LoadingScreen from '../components/LoadingScreen';
import PageHeader from '../components/PageHeader';
import StatCard from '../components/StatCard';
import TaskCard from '../components/TaskCard';
import { useAuth } from '../context/AuthContext';

export default function DashboardPage() {
    const { isAdmin } = useAuth();
    const [loading, setLoading] = useState(true);
    const [dashboard, setDashboard] = useState({ summary: {}, recent_tasks: [] });

    useEffect(() => {
        let cancelled = false;

        const loadDashboard = async () => {
            try {
                // El panel consume un resumen agregado y una lista corta de
                // tareas recientes, ambos ya preparados por el backend.
                const { data } = await api.get('/api/dashboard');
                if (!cancelled) {
                    setDashboard(data);
                }
            } finally {
                if (!cancelled) {
                    setLoading(false);
                }
            }
        };

        loadDashboard();

        return () => {
            cancelled = true;
        };
    }, []);

    if (loading) {
        return <LoadingScreen label="Cargando tu panel..." />;
    }

    // El panel traduce el resumen recibido por API en tarjetas de métricas.
    const summary = dashboard.summary || {};
    const stats = [
        { label: 'Tareas visibles', value: summary.total ?? 0, helper: 'Segun tu rol actual', accent: 'primary' },
        { label: 'Pendientes', value: summary.pending ?? 0, helper: 'Aun sin avances confirmados', accent: 'warning' },
        { label: 'En progreso', value: summary.in_progress ?? 0, helper: 'Con al menos una confirmacion', accent: 'primary' },
        { label: 'Completadas', value: summary.completed ?? 0, helper: 'Todas las partes confirmadas', accent: 'success' },
        ...(isAdmin ? [
            { label: 'Usuarios', value: summary.users_total ?? 0, helper: 'Cuentas registradas', accent: 'primary' },
        ] : []),
    ];

    return (
        <div className="workspace-grid">
            <section className="hero-card">
                <div className="position-relative">
                    <PageHeader
                        eyebrow="Resumen general"
                        title="Panel de control"
                        subtitle="Controla el estado de las tareas, revisa la actividad reciente y entra a la gestion detallada en un clic."
                        actions={isAdmin ? (
                            <Link to="/tasks/new" className="btn btn-light btn-lg">
                                Nueva tarea
                            </Link>
                        ) : null}
                    />

                    <div className="row g-3 mt-2">
                        <div className="col-lg-7">
                            {/* Texto contextual que explica la regla de negocio principal. */}
                            <p className="hero-copy mb-0">
                                Los estados se actualizan segun las confirmaciones de los usuarios asignados.
                                Eso evita cerrar trabajo antes de tiempo y deja trazabilidad clara de quien hizo cada parte.
                            </p>
                        </div>
                        <div className="col-lg-5">
                            {/* Recordatorio visual de la regla de cierre usada por el workflow. */}
                            <div className="glass-card bg-white bg-opacity-10 text-white p-3">
                                <small className="d-block text-uppercase opacity-75">Regla de cierre</small>
                                <strong>Todas las partes deben confirmar antes de completar.</strong>
                            </div>
                        </div>
                    </div>
                </div>
            </section>

            {/* Tarjetas resumen derivadas del objeto summary devuelto por la API. */}
            <section className="row g-3">
                {stats.map((stat) => (
                    <div key={stat.label} className="col-md-6 col-xl-3">
                        <StatCard {...stat} />
                    </div>
                ))}
            </section>

            {/* Las ultimas tareas muestran el mismo JSON que se ve en el listado. */}
            <section className="glass-card p-4">
                <PageHeader
                    eyebrow="Actividad reciente"
                    title="Ultimas tareas"
                    subtitle="Una vista rapida de los ultimos cambios en el tablero."
                />

                {dashboard.recent_tasks?.length ? (
                    <div className="row g-3">
                        {dashboard.recent_tasks.map((task) => (
                            <div key={task.id} className="col-lg-6">
                                {/* Cada tarjeta reutiliza el mismo JSON que el listado de tareas. */}
                                <TaskCard task={task} />
                            </div>
                        ))}
                    </div>
                ) : (
                    <div className="empty-state">
                        <p className="mb-0">Todavia no hay tareas para mostrar.</p>
                    </div>
                )}
            </section>
        </div>
    );
}
