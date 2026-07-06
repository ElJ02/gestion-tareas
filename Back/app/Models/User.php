<?php

namespace App\Models;

use App\Models\Task;
use Database\Factories\UserFactory;
use Illuminate\Database\Eloquent\Relations\BelongsToMany;
use Illuminate\Database\Eloquent\Relations\HasMany;
use Illuminate\Database\Eloquent\Factories\HasFactory;
use Illuminate\Foundation\Auth\User as Authenticatable;
use Laravel\Sanctum\HasApiTokens;
use Illuminate\Notifications\Notifiable;
use Spatie\Permission\Traits\HasRoles;

class User extends Authenticatable
{
    /** @use HasFactory<UserFactory> */
    use HasApiTokens, HasFactory, HasRoles, Notifiable;

    // Datos expuestos al crear o actualizar cuentas desde seeders/factories.
    protected $fillable = [
        'name',
        'email',
        'password',
    ];

    // Campos sensibles que nunca deben serializarse en respuestas JSON.
    protected $hidden = [
        'password',
        'remember_token',
    ];

    // El guard web es el que usa Sanctum para la autenticacion con cookies.
    protected string $guard_name = 'web';

    /**
     * Get the attributes that should be cast.
     *
     * @return array<string, string>
     */
    protected function casts(): array
    {
        return [
            'email_verified_at' => 'datetime',
            'password' => 'hashed',
        ];
    }

    // Tareas creadas por este usuario. Se usa para trazabilidad y estadisticas.
    public function createdTasks(): HasMany
    {
        return $this->hasMany(Task::class, 'created_by');
    }

    // Tareas en las que el usuario figura como asignado en el pivote.
    public function assignedTasks(): BelongsToMany
    {
        return $this->belongsToMany(Task::class)
            ->withPivot(['confirmed_at'])
            ->withTimestamps();
    }
}
