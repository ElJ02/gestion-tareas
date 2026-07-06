<?php

namespace App\Http\Resources;

use Carbon\CarbonInterface;
use Illuminate\Http\Request;
use Illuminate\Http\Resources\Json\JsonResource;

/** @mixin \App\Models\User */
class UserResource extends JsonResource
{
    public function toArray(Request $request): array
    {
        // El pivote se usa al pintar asignaciones de tarea; puede no existir en
        // listados simples y por eso se trata como dato opcional.
        $confirmedAt = $this->pivot?->confirmed_at;

        return [
            'id' => $this->id,
            'name' => $this->name,
            'email' => $this->email,
            // El frontend necesita los roles como lista plana para construir chips.
            'roles' => $this->whenLoaded('roles', fn () => $this->roles->pluck('name')->values()->all(), []),
            'is_admin' => $this->hasRole('admin'),
            // Los conteos solo aparecen si el controlador los pre-cargo.
            'assigned_tasks_count' => $this->whenCounted('assignedTasks'),
            'created_tasks_count' => $this->whenCounted('createdTasks'),
            // Cuando el usuario viene desde una tarea asignada, la confirmacion
            // viajara en ISO 8601 para facilitar render y comparaciones.
            'confirmed_at' => $confirmedAt instanceof CarbonInterface ? $confirmedAt->toIso8601String() : $confirmedAt,
        ];
    }
}
