import { Link } from 'react-router-dom';
import PriorityPill from './PriorityPill';
import StatusPill from './StatusPill';
import { formatDateTime, getInitials } from '../utils/display';

export default function TaskCard({ task }) {
    const assignees = task.assigned_users || [];

    return (
        <article className="task-card glass-card h-100 p-4">
            <div className="d-flex flex-wrap justify-content-between align-items-start gap-2 mb-3">
                <div className="d-flex flex-wrap gap-2">
                    <StatusPill value={task.status?.value || task.status} />
                    <PriorityPill value={task.priority?.value || task.priority} />
                </div>
                <small className="text-secondary">Actualizada {formatDateTime(task.updated_at)}</small>
            </div>

            <h3 className="task-title">{task.title}</h3>
            <p className="task-snippet mt-2 mb-4">{task.description || 'Sin descripcion detallada.'}</p>

            <div className="d-flex flex-wrap gap-2 mb-4">
                {assignees.slice(0, 4).map((user) => (
                    <span key={user.id} className="person-chip">
                        <span className="avatar-badge">{getInitials(user.name)}</span>
                        <span>{user.name}</span>
                        {user.confirmed_at ? <span className="badge rounded-pill text-bg-success ms-1">OK</span> : null}
                    </span>
                ))}
                {assignees.length > 4 ? (
                    <span className="person-chip">
                        +{assignees.length - 4} mas
                    </span>
                ) : null}
            </div>

            <div className="d-flex flex-wrap gap-2 justify-content-end">
                <Link to={`/tasks/${task.id}`} className="btn btn-outline-primary btn-sm">
                    Ver
                </Link>
                {task.can?.edit ? (
                    <Link to={`/tasks/${task.id}/edit`} className="btn btn-primary btn-sm">
                        Editar
                    </Link>
                ) : null}
            </div>
        </article>
    );
}
