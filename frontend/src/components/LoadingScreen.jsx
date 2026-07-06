export default function LoadingScreen({ label = 'Cargando sistema...' }) {
    return (
        <div className="loading-screen">
            <div className="loading-card glass-card text-center">
                <div className="spinner-border text-primary mb-3" role="status" aria-hidden="true" />
                <p className="mb-0 fw-semibold">{label}</p>
            </div>
        </div>
    );
}
