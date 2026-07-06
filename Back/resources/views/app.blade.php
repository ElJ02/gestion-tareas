<!DOCTYPE html>
<html lang="es">
    <head>
        <meta charset="utf-8">
        <meta name="viewport" content="width=device-width, initial-scale=1">
        <meta name="csrf-token" content="{{ csrf_token() }}">
        <meta name="theme-color" content="#0f172a">
        <title>{{ config('app.name', 'Sistema de Tareas') }}</title>

        {{-- Vite inyecta el CSS y el JS compilados por la SPA. --}}
        @vite(['resources/css/app.css', 'resources/js/app.js'])
    </head>
    <body>
        {{-- Punto de montaje donde React renderiza toda la aplicacion. --}}
        <div id="app"></div>
    </body>
</html>
