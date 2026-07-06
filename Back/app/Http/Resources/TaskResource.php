<?php

namespace App\Http\Resources;

use App\Enums\TaskPriority;
use App\Enums\TaskStatus;
use Illuminate\Http\Request;
use Illuminate\Http\Resources\Json\JsonResource;

/** @mixin \App\Models\Task */
class TaskResource extends JsonResource
{
    public function toArray(Request $request): array
    {
        // Los enums pueden llegar ya casteados o como strings segun el origen de
        // la instancia, por eso normalizamos antes de serializar.
        $status = $this->status instanceof TaskStatus ? $this->status : TaskStatus::from((string) $this->status);
        $priority = $this->priority instanceof TaskPriority ? $this->priority : TaskPriority::from((string) $this->priority);
        // Si la relacion no fue cargada, devolvemos una coleccion vacia para no
        // disparar consultas accidentales desde el Resource.
        $assignedUsers = $this->relationLoaded('assignedUsers') ? $this->assignedUsers : collect();

        return [
            'id' => $this->id,
            'title' => $this->title,
            'description' => $this->description,
            // El frontend recibe valor, etiqueta y clase visual en un solo objeto.
            'status' => [
                'value' => $status->value,
                'label' => $status->label(),
                'badge_class' => $status->badgeClass(),
            ],
            // Misma estrategia para prioridad: contrato de datos completo para UI.
            'priority' => [
                'value' => $priority->value,
                'label' => $priority->label(),
                'badge_class' => $priority->badgeClass(),
            ],
            // El detalle y las tarjetas muestran el autor sin tener que abrir la
            // relacion completa de usuario.
            'created_by' => [
                'id' => $this->creator?->id,
                'name' => $this->creator?->name,
            ],
            // La coleccion de usuarios asignados ya llega lista para pintar chips,
            // badges de confirmacion y conteos.
            'assigned_users' => UserResource::collection($assignedUsers)->resolve($request),
            'assigned_users_count' => $assignedUsers->count(),
            'confirmed_users_count' => $assignedUsers->filter(fn ($assignedUser) => $assignedUser->pivot?->confirmed_at !== null)->count(),
            // La SPA usa estas banderas para mostrar o ocultar acciones sin tener
            // que recalcular permisos en el cliente.
            'can' => [
                'edit' => $request->user()?->can('update', $this->resource) ?? false,
                'delete' => $request->user()?->can('delete', $this->resource) ?? false,
                'confirm' => $request->user()?->can('confirm', $this->resource) ?? false,
                'manage_assignments' => $request->user()?->can('manageAssignments', $this->resource) ?? false,
            ],
            'created_at' => $this->created_at?->toIso8601String(),
            'updated_at' => $this->updated_at?->toIso8601String(),
        ];
    }
}
