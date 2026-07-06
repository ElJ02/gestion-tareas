export default function StatCard({ label, value, helper, accent = 'primary' }) {
    return (
        <article className="stat-card">
            {/* Tarjeta resumida para numeros del panel. El color lo define `accent`. */}
            <p className="text-uppercase text-secondary small mb-2">{label}</p>
            <div className="d-flex align-items-end justify-content-between gap-3">
                <div>
                    <p className={`stat-value text-${accent} mb-1`}>{value}</p>
                    {helper ? <p className="text-secondary mb-0">{helper}</p> : null}
                </div>
                <div className={`stat-accent stat-accent-${accent}`} />
            </div>
        </article>
    );
}
