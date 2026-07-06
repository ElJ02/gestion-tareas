<?php

namespace App\Http\Controllers\Api;

use App\Http\Controllers\Controller;
use App\Http\Resources\UserResource;
use App\Models\User;
use Illuminate\Http\JsonResponse;
use Illuminate\Http\Request;

class UserController extends Controller
{
    /**
     * Devuelve el directorio completo de usuarios con roles y conteos para que
     * el admin pueda asignar tareas y revisar trazabilidad.
     */
    public function index(Request $request): JsonResponse
    {
        // El frontend necesita un listado simple, ordenado y enriquecido con
        // conteos para armar checks de asignacion y la tabla de administracion.
        $users = User::query()
            ->with('roles')
            ->withCount(['assignedTasks', 'createdTasks'])
            ->orderBy('name')
            ->get();

        return response()->json([
            'users' => UserResource::collection($users)->resolve($request),
        ]);
    }
}
