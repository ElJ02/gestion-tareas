import { getTaskPriorityMeta } from '../utils/taskMeta';

export default function PriorityPill({ value }) {
    // Misma idea que el status: el enum de backend y el helper del frontend
    // comparten la forma visual de la prioridad.
    const meta = getTaskPriorityMeta(value);

    return <span className={`badge rounded-pill ${meta.badgeClass}`}>{meta.label}</span>;
}
