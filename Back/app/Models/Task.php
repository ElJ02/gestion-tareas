<?php

namespace App\Models;

use App\Enums\TaskPriority;
use App\Enums\TaskStatus;
use Database\Factories\TaskFactory;
use Illuminate\Database\Eloquent\Builder;
use Illuminate\Database\Eloquent\Factories\HasFactory;
use Illuminate\Database\Eloquent\Model;
use Illuminate\Database\Eloquent\Relations\BelongsTo;
use Illuminate\Database\Eloquent\Relations\BelongsToMany;

class Task extends Model
{
    /** @use HasFactory<TaskFactory> */
    use HasFactory;

    // Campos que pueden llenarse desde formularios o servicios de dominio.
    protected $fillable = [
        'title',
        'description',
        'status',
        'priority',
        'created_by',
    ];

    // Convertimos los strings persistidos en enums para que PHP y la UI trabajen
    // con metadatos consistentes de estado y prioridad.
    protected function casts(): array
    {
        return [
            'status' => TaskStatus::class,
            'priority' => TaskPriority::class,
        ];
    }

    // Usuario que creo la tarea. Se expone en el detalle y en el panel.
    public function creator(): BelongsTo
    {
        return $this->belongsTo(User::class, 'created_by');
    }

    // Usuarios asignados a la tarea. El pivote guarda la confirmacion individual.
    public function assignedUsers(): BelongsToMany
    {
        return $this->belongsToMany(User::class)
            ->withPivot(['confirmed_at'])
            ->withTimestamps()
            ->orderBy('name');
    }

    /**
     * El administrador ve todo; el resto solo ve tareas donde esta asignado.
     * Esta scope se reutiliza en listados, dashboard y detalle para no repetir
     * la misma regla de visibilidad en cada controlador.
     */
    public function scopeVisibleTo(Builder $query, User $user): Builder
    {
        if ($user->hasRole('admin')) {
            return $query;
        }

        return $query->whereHas('assignedUsers', function (Builder $relation) use ($user): void {
            $relation->whereKey($user->getKey());
        });
    }
}
