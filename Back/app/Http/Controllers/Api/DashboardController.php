<?php

namespace App\Http\Controllers\Api;

use App\Enums\TaskStatus;
use App\Http\Controllers\Controller;
use App\Http\Resources\TaskResource;
use App\Models\Task;
use App\Models\User;
use Illuminate\Http\JsonResponse;
use Illuminate\Http\Request;

class DashboardController extends Controller
{
    /**
     * Calcula el resumen que necesita el panel y devuelve las ultimas tareas
     * visibles para el usuario actual.
     */
    public function index(Request $request): JsonResponse
    {
        $user = $request->user();
        // Reutilizamos la misma base de consulta para contar distintos estados sin
        // reconstruir la condicion de visibilidad en cada calculo.
        $visibleTasks = Task::query()->visibleTo($user);

        $summary = [
            'total' => (clone $visibleTasks)->count(),
            'pending' => (clone $visibleTasks)->where('status', TaskStatus::Pending->value)->count(),
            'in_progress' => (clone $visibleTasks)->where('status', TaskStatus::InProgress->value)->count(),
            'completed' => (clone $visibleTasks)->where('status', TaskStatus::Completed->value)->count(),
            'users_total' => $user->hasRole('admin') ? User::count() : null,
        ];

        // El panel solo muestra un recorte de actividad reciente para no saturar la UI.
        $recentTasks = (clone $visibleTasks)
            ->with(['creator', 'assignedUsers.roles'])
            ->latest()
            ->limit(5)
            ->get();

        return response()->json([
            'summary' => $summary,
            'recent_tasks' => TaskResource::collection($recentTasks)->resolve($request),
        ]);
    }
}
