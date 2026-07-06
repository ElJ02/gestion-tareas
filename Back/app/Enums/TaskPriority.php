<?php

namespace App\Enums;

// Prioridades canonicas de la tarea. Igual que el estado, se serializa con
// metadatos listos para la interfaz.
enum TaskPriority: string
{
    case Low = 'low';
    case Medium = 'medium';
    case High = 'high';

    // Texto que el usuario final lee en formularios, filtros y badges.
    public function label(): string
    {
        return match ($this) {
            self::Low => 'Baja',
            self::Medium => 'Media',
            self::High => 'Alta',
        };
    }

    // Variantes de color para no repetir la logica visual entre recursos y UI.
    public function badgeClass(): string
    {
        return match ($this) {
            self::Low => 'bg-success-subtle text-success-emphasis border border-success-subtle',
            self::Medium => 'bg-warning-subtle text-warning-emphasis border border-warning-subtle',
            self::High => 'bg-danger-subtle text-danger-emphasis border border-danger-subtle',
        };
    }
}
