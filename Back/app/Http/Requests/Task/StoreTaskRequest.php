<?php

namespace App\Http\Requests\Task;

use App\Enums\TaskPriority;
use App\Models\Task;
use Illuminate\Foundation\Http\FormRequest;
use Illuminate\Validation\Rule;

class StoreTaskRequest extends FormRequest
{
    // La creacion la controla la policy de Task.
    public function authorize(): bool
    {
        return $this->user()?->can('create', Task::class) ?? false;
    }

    // El payload debe traer el mismo contrato que espera el servicio de flujo.
    public function rules(): array
    {
        return [
            'title' => ['required', 'string', 'max:255'],
            'description' => ['nullable', 'string'],
            'priority' => ['required', Rule::enum(TaskPriority::class)],
            // No permitimos crear una tarea sin al menos un usuario asignado porque
            // el estado depende de confirmaciones individuales.
            'assigned_user_ids' => ['required', 'array', 'min:1'],
            'assigned_user_ids.*' => ['integer', 'distinct', 'exists:users,id'],
        ];
    }

    // Mensajes orientados a la UI y no a detalles internos de Laravel.
    public function messages(): array
    {
        return [
            'title.required' => 'El titulo es obligatorio.',
            'priority.required' => 'La prioridad es obligatoria.',
            'assigned_user_ids.required' => 'Debes asignar al menos un usuario.',
            'assigned_user_ids.min' => 'Debes asignar al menos un usuario.',
            'assigned_user_ids.*.exists' => 'Uno de los usuarios seleccionados no existe.',
        ];
    }
}
