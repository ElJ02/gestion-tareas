<?php

use Illuminate\Foundation\Application;
use Illuminate\Http\Request;

define('LARAVEL_START', microtime(true));

// Si existe el archivo de mantenimiento, Laravel corta aqui y sirve la pagina
// de mantenimiento antes de cargar el resto del framework.
if (file_exists($maintenance = __DIR__.'/../storage/framework/maintenance.php')) {
    require $maintenance;
}

// Cargamos el autoloader generado por Composer para resolver clases del proyecto
// y de sus dependencias sin incluir archivos manualmente.
require __DIR__.'/../vendor/autoload.php';

// Bootstrap del framework: se crea la app y se delega el manejo de la request.
/** @var Application $app */
$app = require_once __DIR__.'/../bootstrap/app.php';

$app->handleRequest(Request::capture());
