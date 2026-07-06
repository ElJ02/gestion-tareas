import { Link } from 'react-router-dom';

export default function AccessDeniedCard({ title = 'Acceso denegado', message = 'No tenes permisos para ver esta pantalla.' }) {
    return (
        <div className="empty-state">
            {/* Este componente se usa cuando la policy o un guard bloquea la vista. */}
            <p className="page-eyebrow mb-2">Permisos</p>
            <h1 className="page-title mb-3">{title}</h1>
            <p className="page-subtitle mx-auto">{message}</p>
            <div className="mt-4">
                <Link to="/" className="btn btn-primary">
                    Volver al panel
                </Link>
            </div>
        </div>
    );
}
