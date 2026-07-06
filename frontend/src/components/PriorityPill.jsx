import { getTaskPriorityMeta } from '../utils/taskMeta';

export default function PriorityPill({ value }) {
    const meta = getTaskPriorityMeta(value);

    return <span className={`badge rounded-pill ${meta.badgeClass}`}>{meta.label}</span>;
}
