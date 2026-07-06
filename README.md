# Gestion Tareas

Monorepo del sistema de gestion de tareas.

## Estructura

- `Back/`: backend Laravel, API y documentacion principal.
- `frontend/`: SPA React independiente para consumir la misma API.
- `gestion-tareas-guia-inicio.pdf`: guia de inicio del proyecto.

## Requisitos

- PHP 8.3 o superior.
- Composer 2.
- Node.js 22 o superior.
- MySQL o MariaDB.

## Documentacion

La guia completa de instalacion y uso esta en [Back/README.md](./Back/README.md).

## Puesta en marcha rapida

Backend:

```bash
cd Back
composer install
npm install
cp .env.example .env
php artisan key:generate
php artisan migrate --seed
npm run build
php artisan serve
```

Frontend separado:

```bash
cd frontend
npm install
cp .env.example .env.local
npm run dev
```
