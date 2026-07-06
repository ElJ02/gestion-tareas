<?php

namespace Tests\Feature;

use App\Enums\TaskPriority;
use App\Enums\TaskStatus;
use App\Models\Task;
use App\Models\User;
use Illuminate\Foundation\Testing\RefreshDatabase;
use Spatie\Permission\Models\Role;
use Spatie\Permission\PermissionRegistrar;
use Tests\TestCase;

class TaskManagementTest extends TestCase
{
    use RefreshDatabase;

    // Cada prueba recrea roles desde cero para mantener el entorno aislado.
    protected function setUp(): void
    {
        parent::setUp();

        app(PermissionRegistrar::class)->forgetCachedPermissions();
        Role::findOrCreate('admin');
        Role::findOrCreate('standard');
    }

    // Cubre el flujo completo de autenticacion por cookie: login, /api/me y logout.
    public function test_user_can_log_in_view_me_and_log_out(): void
    {
        $admin = $this->createUserWithRole('admin', [
            'name' => 'Admin Demo',
            'email' => 'admin@tareas.test',
        ]);

        $response = $this->withServerVariables([
            'HTTP_HOST' => 'localhost:8000',
            'HTTP_ORIGIN' => 'http://localhost:8000',
            'HTTP_REFERER' => 'http://localhost:8000/',
        ])->postJson('/login', [
            'email' => $admin->email,
            'password' => 'password',
        ]);

        $response->assertOk()
            ->assertJsonPath('user.email', $admin->email)
            ->assertJsonPath('user.is_admin', true);

        $this->assertAuthenticated('web');

        $this->withServerVariables([
            'HTTP_HOST' => 'localhost:8000',
            'HTTP_ORIGIN' => 'http://localhost:8000',
            'HTTP_REFERER' => 'http://localhost:8000/',
        ])->getJson('/api/me')
            ->assertOk()
            ->assertJsonPath('user.email', $admin->email)
            ->assertJsonPath('user.is_admin', true);

        $this->withServerVariables([
            'HTTP_HOST' => 'localhost:8000',
            'HTTP_ORIGIN' => 'http://localhost:8000',
            'HTTP_REFERER' => 'http://localhost:8000/',
        ])->postJson('/logout')->assertOk();

        $this->assertGuest('web');
    }

    // Verifica que el admin pueda crear tareas, vincular usuarios y listar el
    // directorio de cuentas disponibles.
    public function test_admin_can_create_tasks_and_list_users(): void
    {
        $admin = $this->createUserWithRole('admin', [
            'name' => 'Admin Demo',
            'email' => 'admin@tareas.test',
        ]);
        $ana = $this->createUserWithRole('standard', [
            'name' => 'Ana Lopez',
            'email' => 'ana@tareas.test',
        ]);
        $juan = $this->createUserWithRole('standard', [
            'name' => 'Juan Perez',
            'email' => 'juan@tareas.test',
        ]);

        $response = $this->actingAs($admin)->postJson('/api/tasks', [
            'title' => 'Preparar informe mensual',
            'description' => 'Revisar avances y cerrar el reporte del mes.',
            'priority' => TaskPriority::High->value,
            'assigned_user_ids' => [$ana->id, $juan->id],
        ]);

        $response->assertCreated()
            ->assertJsonPath('task.title', 'Preparar informe mensual')
            ->assertJsonPath('task.priority.value', TaskPriority::High->value)
            ->assertJsonPath('task.status.value', TaskStatus::Pending->value)
            ->assertJsonPath('task.assigned_users_count', 2)
            ->assertJsonPath('task.confirmed_users_count', 0);

        $taskId = $response->json('task.id');

        $this->assertDatabaseHas('tasks', [
            'id' => $taskId,
            'created_by' => $admin->id,
            'status' => TaskStatus::Pending->value,
            'priority' => TaskPriority::High->value,
        ]);

        $this->assertDatabaseHas('task_user', [
            'task_id' => $taskId,
            'user_id' => $ana->id,
        ]);

        $this->assertDatabaseHas('task_user', [
            'task_id' => $taskId,
            'user_id' => $juan->id,
        ]);

        $this->actingAs($admin)->getJson('/api/users')
            ->assertOk()
            ->assertJsonCount(3, 'users');
    }

    // Comprueba que el usuario estandar no pueda ejecutar operaciones de admin.
    public function test_standard_user_cannot_create_tasks_or_manage_users(): void
    {
        $admin = $this->createUserWithRole('admin', [
            'name' => 'Admin Demo',
            'email' => 'admin@tareas.test',
        ]);
        $standard = $this->createUserWithRole('standard', [
            'name' => 'Ana Lopez',
            'email' => 'ana@tareas.test',
        ]);
        $other = $this->createUserWithRole('standard', [
            'name' => 'Juan Perez',
            'email' => 'juan@tareas.test',
        ]);

        $task = $this->actingAs($admin)->postJson('/api/tasks', [
            'title' => 'Tarea base',
            'description' => 'Solo para probar permisos.',
            'priority' => TaskPriority::Medium->value,
            'assigned_user_ids' => [$standard->id, $other->id],
        ])->json('task');

        $this->actingAs($standard)->postJson('/api/tasks', [
            'title' => 'No permitido',
            'description' => 'Debe rechazarlo.',
            'priority' => TaskPriority::Low->value,
            'assigned_user_ids' => [$standard->id],
        ])->assertForbidden();

        $this->actingAs($standard)->getJson('/api/users')->assertForbidden();

        $this->actingAs($standard)->getJson('/api/tasks/'.$task['id'])
            ->assertOk();
    }

    // Valida el flujo de confirmacion individual y el recalculo automatico del
    // estado de la tarea cuando cambia el pivote.
    public function test_assignees_can_confirm_revoke_and_tasks_recalculate_status(): void
    {
        $admin = $this->createUserWithRole('admin', [
            'name' => 'Admin Demo',
            'email' => 'admin@tareas.test',
        ]);
        $ana = $this->createUserWithRole('standard', [
            'name' => 'Ana Lopez',
            'email' => 'ana@tareas.test',
        ]);
        $juan = $this->createUserWithRole('standard', [
            'name' => 'Juan Perez',
            'email' => 'juan@tareas.test',
        ]);

        $task = $this->actingAs($admin)->postJson('/api/tasks', [
            'title' => 'Coordinar lanzamiento',
            'description' => 'Dos personas deben cerrar su parte.',
            'priority' => TaskPriority::High->value,
            'assigned_user_ids' => [$ana->id, $juan->id],
        ])->json('task');

        $this->actingAs($ana)->postJson('/api/tasks/'.$task['id'].'/confirm')
            ->assertOk()
            ->assertJsonPath('task.status.value', TaskStatus::InProgress->value)
            ->assertJsonPath('task.confirmed_users_count', 1);

        $this->actingAs($juan)->postJson('/api/tasks/'.$task['id'].'/confirm')
            ->assertOk()
            ->assertJsonPath('task.status.value', TaskStatus::Completed->value)
            ->assertJsonPath('task.confirmed_users_count', 2);

        $this->actingAs($ana)->deleteJson('/api/tasks/'.$task['id'].'/confirm')
            ->assertOk()
            ->assertJsonPath('task.status.value', TaskStatus::InProgress->value)
            ->assertJsonPath('task.confirmed_users_count', 1);
    }

    // Asegura que reasignar no borre confirmaciones previas de quienes siguen
    // dentro de la tarea.
    public function test_admin_can_reassign_task_and_keep_confirmations(): void
    {
        $admin = $this->createUserWithRole('admin', [
            'name' => 'Admin Demo',
            'email' => 'admin@tareas.test',
        ]);
        $ana = $this->createUserWithRole('standard', [
            'name' => 'Ana Lopez',
            'email' => 'ana@tareas.test',
        ]);
        $juan = $this->createUserWithRole('standard', [
            'name' => 'Juan Perez',
            'email' => 'juan@tareas.test',
        ]);
        $maria = $this->createUserWithRole('standard', [
            'name' => 'Maria Torres',
            'email' => 'maria@tareas.test',
        ]);

        $task = $this->actingAs($admin)->postJson('/api/tasks', [
            'title' => 'Actualizar tablero interno',
            'description' => 'Primero quedan dos usuarios confirmados.',
            'priority' => TaskPriority::Medium->value,
            'assigned_user_ids' => [$ana->id, $juan->id],
        ])->json('task');

        $this->actingAs($ana)->postJson('/api/tasks/'.$task['id'].'/confirm')->assertOk();
        $this->actingAs($juan)->postJson('/api/tasks/'.$task['id'].'/confirm')->assertOk();

        $response = $this->actingAs($admin)->putJson('/api/tasks/'.$task['id'], [
            'title' => 'Actualizar tablero interno',
            'description' => 'Se cambio un integrante del equipo.',
            'priority' => TaskPriority::Medium->value,
            'assigned_user_ids' => [$ana->id, $maria->id],
        ]);

        $response->assertOk()
            ->assertJsonPath('task.status.value', TaskStatus::InProgress->value)
            ->assertJsonPath('task.assigned_users_count', 2)
            ->assertJsonPath('task.confirmed_users_count', 1);

        $assignedUsers = collect($response->json('task.assigned_users'));

        $this->assertNotNull($assignedUsers->firstWhere('id', $ana->id)['confirmed_at']);
        $this->assertNull($assignedUsers->firstWhere('id', $maria->id)['confirmed_at']);
    }

    // La API de listado solo expone las tareas que el usuario puede ver.
    public function test_standard_user_only_sees_assigned_tasks(): void
    {
        $admin = $this->createUserWithRole('admin', [
            'name' => 'Admin Demo',
            'email' => 'admin@tareas.test',
        ]);
        $ana = $this->createUserWithRole('standard', [
            'name' => 'Ana Lopez',
            'email' => 'ana@tareas.test',
        ]);
        $juan = $this->createUserWithRole('standard', [
            'name' => 'Juan Perez',
            'email' => 'juan@tareas.test',
        ]);

        $taskOne = $this->actingAs($admin)->postJson('/api/tasks', [
            'title' => 'Tarea visible',
            'description' => 'Solo para Ana.',
            'priority' => TaskPriority::Low->value,
            'assigned_user_ids' => [$ana->id],
        ])->json('task');

        $taskTwo = $this->actingAs($admin)->postJson('/api/tasks', [
            'title' => 'Tarea oculta',
            'description' => 'Solo para Juan.',
            'priority' => TaskPriority::Low->value,
            'assigned_user_ids' => [$juan->id],
        ])->json('task');

        $this->actingAs($ana)->getJson('/api/tasks')
            ->assertOk()
            ->assertJsonCount(1, 'tasks')
            ->assertJsonPath('tasks.0.id', $taskOne['id']);

        $this->actingAs($ana)->getJson('/api/tasks/'.$taskTwo['id'])->assertForbidden();
    }

    // Utilidad interna para fabricar usuarios con rol y atributos custom.
    private function createUserWithRole(string $role, array $attributes = []): User
    {
        $user = User::factory()->create($attributes);
        $user->assignRole($role);

        return $user;
    }
}
