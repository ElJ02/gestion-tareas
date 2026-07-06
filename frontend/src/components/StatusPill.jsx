import { getTaskStatusMeta } from '../utils/taskMeta';

export default function StatusPill({ value }) {
    const meta = getTaskStatusMeta(value);

    return <span className={`badge rounded-pill ${meta.badgeClass}`}>{meta.label}</span>;
}
