import { getTaskStatusMeta } from '../utils/taskMeta';

export default function StatusPill({ value }) {
    // El mapeo viene de una tabla centralizada para no repetir labels/clases.
    const meta = getTaskStatusMeta(value);

    return <span className={`badge rounded-pill ${meta.badgeClass}`}>{meta.label}</span>;
}
