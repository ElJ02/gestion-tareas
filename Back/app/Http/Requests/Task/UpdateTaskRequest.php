<?php

namespace App\Http\Requests\Task;

use App\Enums\TaskPriority;
use App\Models\Task;
use Illuminate\Foundation\Http\FormRequest;
use Illuminate\Validation\Rule;

class UpdateTaskRequest extends FormRequest
{
    // La policy decide si el usuario puede editar la tarea concreta.
    public function authorize(): bool
    {
        /** @var Task|null $task */
        $task = $this->route('task');

        return $task ? ($this->user()?->can('update', $task) ?? false) : false;
    }

    // Reglas compartidas con el formulario de creacion, mas la restriccion de
    // asignaciones cuando no es admin.
    public function rules(): array
    {
        return [
            'title' => ['required', 'string', 'max:255'],
            'description' => ['nullable', 'string'],
            'priority' => ['required', Rule::enum(TaskPriority::class)],
            'assigned_user_ids' => [
                'sometimes',
                'array',
                'min:1',
                Rule::prohibitedIf(! $this->user()?->hasRole('admin')),
            ],
            'assigned_user_ids.*' => ['integer', 'distinct', 'exists:users,id'],
        ];
    }

    // Mensajes especificos para los casos que la SPA muestra inline.
    public function messages(): array
    {
        return [
            'title.required' => 'El titulo es obligatorio.',
            'priority.required' => 'La prioridad es obligatoria.',
            'assigned_user_ids.min' => 'Debes asignar al menos un usuario.',
            'assigned_user_ids.prohibited' => 'Solo el administrador puede cambiar los usuarios asignados.',
        ];
    }
}
