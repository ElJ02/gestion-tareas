<?php

namespace App\Http\Controllers\Api;

use App\Http\Controllers\Controller;
use App\Http\Requests\Task\StoreTaskRequest;
use App\Http\Requests\Task\UpdateTaskRequest;
use App\Http\Resources\TaskResource;
use App\Models\Task;
use App\Services\TaskWorkflowService;
use Illuminate\Http\JsonResponse;
use Illuminate\Http\Request;

class TaskController extends Controller
{
    public function __construct(private readonly TaskWorkflowService $workflow)
    {
    }

    /**
     * Lista solo las tareas visibles para el usuario actual y aplica filtros que
     * viajan desde la UI como query params.
     */
    public function index(Request $request): JsonResponse
    {
        // Partimos de las tareas que el usuario puede ver y pre-cargamos las
        // relaciones que el frontend necesita para pintar tarjetas y detalle.
        $query = Task::query()
            ->visibleTo($request->user())
            ->with(['creator', 'assignedUsers.roles']);

        // El filtro por estado baja directamente desde el formulario de la SPA.
        if ($request->filled('status')) {
            $query->where('status', (string) $request->string('status'));
        }

        // La prioridad se maneja con el mismo contrato de string que usa el UI.
        if ($request->filled('priority')) {
            $query->where('priority', (string) $request->string('priority'));
        }

        // La busqueda recorre titulo y descripcion para el listado principal.
        if ($request->filled('search')) {
            $search = trim((string) $request->string('search'));
            $query->where(function ($subQuery) use ($search): void {
                $subQuery->where('title', 'like', "%{$search}%")
                    ->orWhere('description', 'like', "%{$search}%");
            });
        }

        // Orden descendente para mostrar primero la actividad mas reciente.
        $tasks = $query->latest()->get();

        return response()->json([
            'tasks' => TaskResource::collection($tasks)->resolve($request),
        ]);
    }

    /**
     * Devuelve una tarea puntual con sus relaciones, respetando la policy.
     */
    public function show(Request $request, Task $task): JsonResponse
    {
        $this->authorize('view', $task);

        // El detalle necesita creador, asignados y roles para construir la vista.
        $task->load(['creator', 'assignedUsers.roles']);

        return response()->json([
            'task' => TaskResource::make($task)->resolve($request),
        ]);
    }

    /**
     * Crea una tarea usando el servicio de flujo para mantener la transaccion
     * y el recalculo de estado en un solo lugar.
     */
    public function store(StoreTaskRequest $request): JsonResponse
    {
        $task = $this->workflow->create($request->validated(), $request->user());

        return response()->json([
            'message' => 'La tarea fue creada correctamente.',
            'task' => TaskResource::make($task)->resolve($request),
        ], 201);
    }

    /**
     * Actualiza datos editables de la tarea. Si el actor es admin, tambien
     * puede sincronizar los usuarios asignados.
     */
    public function update(UpdateTaskRequest $request, Task $task): JsonResponse
    {
        $task = $this->workflow->update($task, $request->validated(), $request->user());

        return response()->json([
            'message' => 'La tarea fue actualizada correctamente.',
            'task' => TaskResource::make($task)->resolve($request),
        ]);
    }

    /**
     * Elimina la tarea completa. Esta accion queda restringida a administradores.
     */
    public function destroy(Request $request, Task $task): JsonResponse
    {
        $this->authorize('delete', $task);

        $task->delete();

        return response()->json(null, 204);
    }

    /**
     * Marca la confirmacion del usuario actual en el pivote tarea-usuario.
     */
    public function confirm(Request $request, Task $task): JsonResponse
    {
        $this->authorize('confirm', $task);

        $task = $this->workflow->confirm($task, $request->user());

        return response()->json([
            'message' => 'Tu confirmacion fue registrada.',
            'task' => TaskResource::make($task)->resolve($request),
        ]);
    }

    /**
     * Revierte la confirmacion del usuario actual sobre la tarea.
     */
    public function unconfirm(Request $request, Task $task): JsonResponse
    {
        $this->authorize('confirm', $task);

        $task = $this->workflow->unconfirm($task, $request->user());

        return response()->json([
            'message' => 'Tu confirmacion fue revertida.',
            'task' => TaskResource::make($task)->resolve($request),
        ]);
    }
}
