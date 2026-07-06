# Sistema de gestion de tareas

SPA en React sobre Laravel para administrar tareas con asignacion multiple de usuarios, roles `administrador` y `estandar`, autenticacion por cookies con Sanctum y flujo de confirmacion por usuario.

Ademas del front embebido legacy, el repositorio incluye una SPA React separada en `frontend/` para consumir la misma API desde un proyecto independiente.

## Requisitos

- PHP 8.3 o superior.
- Composer 2.
- Node.js 22 o superior.
- MySQL o MariaDB.

## Instalacion

1. Instala dependencias PHP y JS:

```bash
composer install
npm install
```

Si tambien vas a usar el frontend separado en `../frontend/`, instala sus dependencias desde `Back/`:

```bash
npm install --prefix ../frontend
```

2. Copia y ajusta el archivo de entorno:

```bash
cp .env.example .env
php artisan key:generate
```

3. Configura la base de datos MySQL/MariaDB en `.env`.

4. Ejecuta migraciones y seeders:

```bash
php artisan migrate --seed
```

5. Compila la SPA embebida o levanta el modo desarrollo:

```bash
npm run build
# o
npm run dev
```

6. Inicia Laravel:

```bash
php artisan serve
```

## Laragon

Si queres trabajar con Laragon, este proyecto funciona bien con un virtual host local.

1. Copia el proyecto dentro de `C:\laragon\www\gestion-tareas` o donde tengas tus sitios.
2. En Laragon, activa `Auto Virtual Hosts` y abrilo como `http://gestion-tareas.test`.
3. Copia [`.env.laragon.example`](./.env.laragon.example) a `.env`. Esa plantilla ya trae MySQL local configurado para Laragon.
4. Si Laragon te genero otro dominio, ajusta `APP_URL` y `SANCTUM_STATEFUL_DOMAINS` al mismo host.
5. Crea la base de datos en MySQL/MariaDB:

```sql
CREATE DATABASE gestion_tareas CHARACTER SET utf8mb4 COLLATE utf8mb4_unicode_ci;
```

En la instalacion por defecto de Laragon, el usuario suele ser `root` y la contrasena queda vacia.

6. Instala dependencias y prepara la app:

```bash
composer install
npm install
php artisan key:generate
php artisan migrate --seed
```

7. Compila la SPA embebida:

```bash
npm run build
```

8. Abri la app desde el dominio de Laragon:

```text
http://gestion-tareas.test
```

Si preferis desarrollo con recarga en caliente, podes usar `npm run dev` en una terminal aparte. En ese caso, manten abierta la app desde Laragon y Vite servira los assets desde `http://127.0.0.1:5173`.

## Frontend separado

El proyecto tambien incluye una SPA React independiente en `frontend/`.

1. Copia `frontend/.env.example` a `frontend/.env.local` o define las variables en tu entorno.
2. Si vas a consumir la API desde otro origen, ajusta `VITE_API_BASE_URL` en el front y `CORS_ALLOWED_ORIGINS` en Laravel.
3. Para desarrollo:

```bash
npm run frontend:dev
```

4. Para build:

```bash
npm run frontend:build
```

5. Si el frontend queda detras de un hosting estatico, asegurate de que el servidor reescriba rutas como `/tasks/1` a `index.html`.

## Credenciales de prueba

- Admin: `admin@tareas.test` / `password`
- Usuario: `ana@tareas.test` / `password`

Tambien estan disponibles `juan@tareas.test` y `maria@tareas.test` con la misma contrasena.

## Flujo principal

- El admin crea tareas y asigna uno o mas usuarios.
- Cada usuario confirma su parte desde el detalle de la tarea.
- La tarea pasa a `completada` solo cuando todas las personas asignadas confirmaron.
- Si una asignacion cambia o alguien revoca su confirmacion, el estado se recalcula.

## Pruebas

Antes de ejecutar PHPUnit, asegurese de tener un MySQL o MariaDB accesible con la base de datos de pruebas creada.

```bash
php artisan test
```

## Estructura

- `app/` contiene el dominio, policies, requests, resources y servicios.
- `resources/js/` contiene la SPA React embebida legacy.
- `frontend/` contiene la SPA React separada.
- `database/` incluye migraciones, factories y seeders reproducibles.
