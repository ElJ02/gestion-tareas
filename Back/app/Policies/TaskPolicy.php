<?php

namespace App\Policies;

use App\Models\Task;
use App\Models\User;

class TaskPolicy
{
    /**
     * Permite que el admin actue sobre todo el dominio, salvo la confirmacion,
     * que sigue dependiendo de pertenecer a la tarea.
     */
    public function before(User $user, string $ability): ?bool
    {
        // El administrador controla todo excepto la confirmacion personal,
        // que sigue dependiendo de que realmente forme parte de la tarea.
        if ($user->hasRole('admin') && ! in_array($ability, ['confirm'], true)) {
            return true;
        }

        return null;
    }

    // Cualquier usuario autenticado puede listar el recurso; la visibilidad real
    // se resuelve en la scope visibleTo del modelo.
    public function viewAny(User $user): bool
    {
        return true;
    }

    // Solo se ve el detalle de una tarea si el usuario esta asignado a ella.
    public function view(User $user, Task $task): bool
    {
        return $task->assignedUsers()->whereKey($user->getKey())->exists();
    }

    // La creacion se reserva a administradores.
    public function create(User $user): bool
    {
        return $user->hasRole('admin');
    }

    // La edicion la pueden hacer los usuarios asignados, salvo que el admin
    // entre por la regla before.
    public function update(User $user, Task $task): bool
    {
        return $task->assignedUsers()->whereKey($user->getKey())->exists();
    }

    // El borrado completo queda solo para administradores.
    public function delete(User $user, Task $task): bool
    {
        return $user->hasRole('admin');
    }

    // La confirmacion es personal: debe existir asignacion previa.
    public function confirm(User $user, Task $task): bool
    {
        return $task->assignedUsers()->whereKey($user->getKey())->exists();
    }

    // Regla explicita para la UI de admin que gestiona asignaciones.
    public function manageAssignments(User $user, Task $task): bool
    {
        return $user->hasRole('admin');
    }
}
