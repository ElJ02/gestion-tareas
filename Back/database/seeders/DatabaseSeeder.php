<?php

namespace Database\Seeders;

use App\Enums\TaskPriority;
use App\Enums\TaskStatus;
use App\Models\Task;
use App\Models\User;
use Illuminate\Database\Console\Seeds\WithoutModelEvents;
use Illuminate\Database\Seeder;
use Spatie\Permission\Models\Role;
use Spatie\Permission\PermissionRegistrar;

class DatabaseSeeder extends Seeder
{
    use WithoutModelEvents;

    /**
     * Seed de desarrollo: crea roles, usuarios demo y tareas de ejemplo con
     * confirmaciones reales para que la UI muestre estados consistentes.
     */
    public function run(): void
    {
        // Limpiamos la cache de permisos de Spatie antes de recrear roles.
        app(PermissionRegistrar::class)->forgetCachedPermissions();

        // Roles base que consume la policy y la UI.
        Role::findOrCreate('admin');
        Role::findOrCreate('standard');

        // Usuario administrador usado para probar permisos altos y CRUD total.
        $admin = User::factory()->create([
            'name' => 'Julian Admin',
            'email' => 'admin@tareas.test',
        ]);
        $admin->assignRole('admin');

        // Usuarios estandar que sirven para probar asignaciones y confirmaciones.
        $ana = User::factory()->create([
            'name' => 'Ana Lopez',
            'email' => 'ana@tareas.test',
        ]);
        $ana->assignRole('standard');

        $juan = User::factory()->create([
            'name' => 'Juan Perez',
            'email' => 'juan@tareas.test',
        ]);
        $juan->assignRole('standard');

        $maria = User::factory()->create([
            'name' => 'Maria Torres',
            'email' => 'maria@tareas.test',
        ]);
        $maria->assignRole('standard');

        // Tarea con avance parcial para mostrar el estado "en progreso".
        $taskOne = Task::factory()->create([
            'title' => 'Preparar reporte mensual',
            'description' => 'Compilar ventas, incidencias y observaciones del equipo.',
            'priority' => TaskPriority::High,
            'status' => TaskStatus::InProgress,
            'created_by' => $admin->getKey(),
        ]);
        // El pivote guarda quien confirmo y quien sigue pendiente.
        $taskOne->assignedUsers()->sync([
            $ana->getKey() => ['confirmed_at' => now()],
            $juan->getKey() => ['confirmed_at' => null],
        ]);

        // Tarea ya completada porque todos los asignados confirmaron.
        $taskTwo = Task::factory()->create([
            'title' => 'Actualizar tablero interno',
            'description' => 'Revisar estados y dejar visible el avance de la semana.',
            'priority' => TaskPriority::Medium,
            'status' => TaskStatus::Completed,
            'created_by' => $admin->getKey(),
        ]);
        $taskTwo->assignedUsers()->sync([
            $juan->getKey() => ['confirmed_at' => now()],
            $maria->getKey() => ['confirmed_at' => now()],
        ]);

        // Tarea aun pendiente porque nadie confirmo la parte asignada.
        $taskThree = Task::factory()->create([
            'title' => 'Organizar pendientes del sprint',
            'description' => 'Agrupar tareas abiertas y detectar bloqueos.',
            'priority' => TaskPriority::Low,
            'status' => TaskStatus::Pending,
            'created_by' => $admin->getKey(),
        ]);
        $taskThree->assignedUsers()->sync([
            $ana->getKey() => ['confirmed_at' => null],
            $maria->getKey() => ['confirmed_at' => null],
        ]);

        // Generamos algunas tareas extra para poblar listados y tarjetas del panel.
        Task::factory()
            ->count(3)
            ->create([
                'created_by' => $admin->getKey(),
            ])
            ->each(function (Task $task) use ($ana, $juan): void {
                $task->assignedUsers()->sync([
                    $ana->getKey() => ['confirmed_at' => null],
                    $juan->getKey() => ['confirmed_at' => null],
                ]);
            });
    }
}
