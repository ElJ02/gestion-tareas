<?php

use App\Http\Controllers\Api\DashboardController;
use App\Http\Controllers\Api\TaskController;
use App\Http\Controllers\Api\UserController;
use App\Http\Controllers\AuthController;
use Illuminate\Support\Facades\Route;

// Todas estas rutas requieren una sesion valida de Sanctum. El frontend las
// consume con cookies y espera respuestas JSON ya normalizadas.
Route::middleware('auth:sanctum')->group(function (): void {
    // Devuelve el usuario autentificado con roles y conteos para reconstruir
    // el estado de la app despues de recargar o iniciar sesion.
    Route::get('/me', [AuthController::class, 'me']);
    // Resumen agregado que el panel usa para mostrar los indicadores iniciales.
    Route::get('/dashboard', [DashboardController::class, 'index']);

    // Listado y detalle de tareas visibles para el usuario actual.
    Route::get('/tasks', [TaskController::class, 'index']);
    Route::get('/tasks/{task}', [TaskController::class, 'show']);
    // Creacion y borrado quedan reservados a administradores.
    Route::post('/tasks', [TaskController::class, 'store'])->middleware('role:admin');
    Route::match(['put', 'patch'], '/tasks/{task}', [TaskController::class, 'update']);
    Route::delete('/tasks/{task}', [TaskController::class, 'destroy'])->middleware('role:admin');
    // Las confirmaciones viven en el pivote tarea-usuario y recalculan el estado.
    Route::post('/tasks/{task}/confirm', [TaskController::class, 'confirm']);
    Route::delete('/tasks/{task}/confirm', [TaskController::class, 'unconfirm']);

    // Directorio de usuarios para que el admin pueda asignar tareas.
    Route::get('/users', [UserController::class, 'index'])->middleware('role:admin');
});
