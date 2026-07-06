<?php

namespace App\Services;

use App\Enums\TaskStatus;
use App\Models\Task;
use App\Models\User;
use Illuminate\Support\Collection;
use Illuminate\Support\Facades\DB;
use Illuminate\Validation\ValidationException;

class TaskWorkflowService
{
    /**
     * Crea la tarea y vincula usuarios en la misma transaccion.
     * Si algo falla a mitad de camino, la tarea y sus relaciones se revierten
     * juntas para no dejar estados parciales.
     */
    public function create(array $data, User $creator): Task
    {
        return DB::transaction(function () use ($data, $creator): Task {
            $task = Task::create([
                'title' => $data['title'],
                'description' => $data['description'] ?? null,
                'priority' => $data['priority'],
                'status' => TaskStatus::Pending,
                'created_by' => $creator->getKey(),
            ]);

            // La asignacion se sincroniza antes de calcular el estado final, porque
            // el estado depende de cuantas confirmaciones existan en el pivote.
            $this->syncAssignments($task, $data['assigned_user_ids'] ?? []);
            $this->recalculateStatus($task);

            // Retornamos la tarea refrescada con relaciones para que el Resource
            // entregue un JSON listo para la SPA sin consultas extra.
            return $task->refresh()->load(['creator', 'assignedUsers.roles']);
        });
    }

    /**
     * Actualiza campos y, si el actor es admin, sincroniza usuarios asignados.
     * La logica de asignaciones queda concentrada aqui para que los controladores
     * no mezclen validacion HTTP con reglas de negocio.
     */
    public function update(Task $task, array $data, User $actor): Task
    {
        return DB::transaction(function () use ($task, $data, $actor): Task {
            $task->fill([
                'title' => $data['title'],
                'description' => array_key_exists('description', $data)
                    ? $data['description']
                    : $task->description,
                'priority' => $data['priority'],
            ]);
            $task->save();

            // Solo el admin puede cambiar la composicion del equipo asignado.
            if ($actor->hasRole('admin') && array_key_exists('assigned_user_ids', $data)) {
                $this->syncAssignments($task, $data['assigned_user_ids']);
            }

            // El estado siempre se recalcula a partir del pivote real.
            $this->recalculateStatus($task);

            return $task->refresh()->load(['creator', 'assignedUsers.roles']);
        });
    }

    /**
     * Marca la parte del usuario como finalizada.
     * La confirmacion se guarda en el pivote para conservar el estado por
     * integrante y poder recalcular el avance total.
     */
    public function confirm(Task $task, User $user): Task
    {
        return DB::transaction(function () use ($task, $user): Task {
            $task->assignedUsers()->updateExistingPivot($user->getKey(), [
                'confirmed_at' => now(),
            ]);

            $this->recalculateStatus($task);

            return $task->refresh()->load(['creator', 'assignedUsers.roles']);
        });
    }

    /**
     * Revierte la confirmacion del usuario actual.
     * Se limpia solo la marca temporal del pivote, no la relacion entre tarea
     * y usuario.
     */
    public function unconfirm(Task $task, User $user): Task
    {
        return DB::transaction(function () use ($task, $user): Task {
            $task->assignedUsers()->updateExistingPivot($user->getKey(), [
                'confirmed_at' => null,
            ]);

            $this->recalculateStatus($task);

            return $task->refresh()->load(['creator', 'assignedUsers.roles']);
        });
    }

    /**
     * Sincroniza el pivote preservando las confirmaciones previas de los usuarios
     * que siguen dentro de la tarea.
     */
    public function syncAssignments(Task $task, array|Collection $userIds): void
    {
        // Normalizamos el input porque el formulario puede enviar strings,
        // duplicados o valores vacios segun el origen del checkbox.
        $normalizedIds = collect($userIds)
            ->filter()
            ->map(fn ($userId) => (int) $userId)
            ->unique()
            ->values();

        if ($normalizedIds->isEmpty()) {
            throw ValidationException::withMessages([
                'assigned_user_ids' => 'La tarea debe tener al menos un usuario asignado.',
            ]);
        }

        // Recuperamos el pivote actual para no perder confirmed_at en usuarios que
        // siguen asignados despues de un cambio de equipo.
        $currentAssignments = $task->assignedUsers()
            ->get()
            ->keyBy('id');

        $syncData = $normalizedIds->mapWithKeys(function (int $userId) use ($currentAssignments): array {
            // Si el usuario ya estaba en la tarea, conservamos su confirmacion;
            // si entra nuevo, arranca sin confirmar.
            $confirmedAt = $currentAssignments->get($userId)?->pivot?->confirmed_at;

            return [
                $userId => [
                    'confirmed_at' => $confirmedAt,
                ],
            ];
        })->all();

        $task->assignedUsers()->sync($syncData);
    }

    /**
     * Recalcula el estado segun el pivote real de usuarios confirmados.
     */
    public function recalculateStatus(Task $task): void
    {
        $assignedUsers = $task->assignedUsers()->get();

        if ($assignedUsers->isEmpty()) {
            throw ValidationException::withMessages([
                'assigned_user_ids' => 'La tarea no puede quedar sin usuarios asignados.',
            ]);
        }

        // El estado surge del porcentaje de usuarios confirmados, no de un valor
        // manual; asi evitamos inconsistencias si cambia la composicion del equipo.
        $confirmedCount = $assignedUsers->filter(fn (User $assignedUser) => $assignedUser->pivot?->confirmed_at !== null)->count();
        $totalCount = $assignedUsers->count();

        $status = match (true) {
            $confirmedCount === 0 => TaskStatus::Pending,
            $confirmedCount === $totalCount => TaskStatus::Completed,
            default => TaskStatus::InProgress,
        };

        if ($task->status !== $status) {
            $task->forceFill(['status' => $status])->save();
        }
    }
}
