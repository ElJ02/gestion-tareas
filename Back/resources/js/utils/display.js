export function formatDateTime(value) {
    if (!value) {
        return 'Sin fecha';
    }

    // El formato se unifica en toda la app para que fechas y horas se vean
    // iguales en tarjetas, detalle y tablas.
    return new Intl.DateTimeFormat('es-AR', {
        dateStyle: 'medium',
        timeStyle: 'short',
    }).format(new Date(value));
}

// Extrae iniciales de nombre y apellido para avatares compactos.
export function getInitials(name = '') {
    return name
        .split(' ')
        .filter(Boolean)
        .slice(0, 2)
        .map((part) => part[0]?.toUpperCase())
        .join('');
}
