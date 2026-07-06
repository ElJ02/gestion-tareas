<?php

namespace App\Http\Controllers;

use App\Http\Requests\Auth\LoginRequest;
use App\Http\Resources\UserResource;
use Illuminate\Http\JsonResponse;
use Illuminate\Http\Request;
use Illuminate\Support\Facades\Auth;

class AuthController extends Controller
{
    /**
     * Autentica al usuario con la sesion web y devuelve la version serializada
     * del usuario para que la SPA construya su estado inicial sin pedir otro roundtrip.
     */
    public function login(LoginRequest $request): JsonResponse
    {
        $request->authenticate();

        // Cargamos roles y conteos para que el frontend conozca permisos y resumen
        // de actividad apenas inicia sesion.
        $user = $request->user()->load(['roles'])->loadCount(['assignedTasks', 'createdTasks']);

        return response()->json([
            'message' => 'Sesion iniciada correctamente.',
            'user' => UserResource::make($user)->resolve($request),
        ]);
    }

    /**
     * Cierra la sesion actual, invalida la cookie y rota el token CSRF.
     */
    public function logout(Request $request): JsonResponse
    {
        Auth::guard('web')->logout();

        $request->session()->invalidate();
        $request->session()->regenerateToken();

        return response()->json([
            'message' => 'Sesion cerrada correctamente.',
        ]);
    }

    /**
     * Devuelve el usuario actual para que la SPA pueda rehidratar la sesion.
     */
    public function me(Request $request): JsonResponse
    {
        // El frontend depende de la misma forma de usuario que recibe en login,
        // por eso se reutiliza la misma carga de relaciones y conteos.
        $user = $request->user()->load(['roles'])->loadCount(['assignedTasks', 'createdTasks']);

        return response()->json([
            'user' => UserResource::make($user)->resolve($request),
        ]);
    }
}
