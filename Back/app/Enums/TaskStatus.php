<?php

namespace App\Enums;

// Estados canonicos de una tarea. Se usan tanto en la base como en la UI para
// labels, badges y calculo de progreso.
enum TaskStatus: string
{
    case Pending = 'pending';
    case InProgress = 'in_progress';
    case Completed = 'completed';

    // Etiqueta legible que ve la SPA.
    public function label(): string
    {
        return match ($this) {
            self::Pending => 'Pendiente',
            self::InProgress => 'En progreso',
            self::Completed => 'Completada',
        };
    }

    // Clases Bootstrap que la API expone para que el frontend pinte el badge sin
    // duplicar el mapeo visual en varios componentes.
    public function badgeClass(): string
    {
        return match ($this) {
            self::Pending => 'bg-secondary-subtle text-secondary-emphasis border border-secondary-subtle',
            self::InProgress => 'bg-warning-subtle text-warning-emphasis border border-warning-subtle',
            self::Completed => 'bg-success-subtle text-success-emphasis border border-success-subtle',
        };
    }
}
