export default function PageHeader({ eyebrow, title, subtitle, actions = null }) {
    return (
        <div className="page-header">
            <div>
                {/* Header reutilizable para mantener el mismo patron en panel,
                    listado, detalle y formularios. */}
                {eyebrow ? <p className="page-eyebrow">{eyebrow}</p> : null}
                <h1 className="page-title">{title}</h1>
                {subtitle ? <p className="page-subtitle mt-2">{subtitle}</p> : null}
            </div>
            {actions ? <div className="page-actions">{actions}</div> : null}
        </div>
    );
}
