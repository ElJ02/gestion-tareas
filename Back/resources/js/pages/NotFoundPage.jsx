import { Link } from 'react-router-dom';

export default function NotFoundPage() {
    return (
        <div className="loading-screen">
            {/* Pantalla simple para rutas que no existen en el router de la SPA. */}
            <div className="glass-card p-4 text-center">
                <p className="page-eyebrow">404</p>
                <h1 className="page-title mb-2">Pagina no encontrada</h1>
                <p className="page-subtitle mb-4">
                    La ruta que intentaste abrir no existe o fue movida.
                </p>
                <Link to="/" className="btn btn-primary">
                    Volver al panel
                </Link>
            </div>
        </div>
    );
}
