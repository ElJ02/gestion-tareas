export const taskStatusOptions = [
    { value: 'pending', label: 'Pendiente', badgeClass: 'bg-secondary-subtle text-secondary-emphasis border border-secondary-subtle' },
    { value: 'in_progress', label: 'En progreso', badgeClass: 'bg-warning-subtle text-warning-emphasis border border-warning-subtle' },
    { value: 'completed', label: 'Completada', badgeClass: 'bg-success-subtle text-success-emphasis border border-success-subtle' },
];

export const taskPriorityOptions = [
    { value: 'low', label: 'Baja', badgeClass: 'bg-success-subtle text-success-emphasis border border-success-subtle' },
    { value: 'medium', label: 'Media', badgeClass: 'bg-warning-subtle text-warning-emphasis border border-warning-subtle' },
    { value: 'high', label: 'Alta', badgeClass: 'bg-danger-subtle text-danger-emphasis border border-danger-subtle' },
];

const statusMap = Object.fromEntries(taskStatusOptions.map((option) => [option.value, option]));
const priorityMap = Object.fromEntries(taskPriorityOptions.map((option) => [option.value, option]));

// Los helpers convierten strings del backend en metadatos listos para la UI.
export function getTaskStatusMeta(value) {
    return statusMap[value] || taskStatusOptions[0];
}

export function getTaskPriorityMeta(value) {
    return priorityMap[value] || taskPriorityOptions[1];
}
