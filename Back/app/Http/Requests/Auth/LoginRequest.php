<?php

namespace App\Http\Requests\Auth;

use Illuminate\Foundation\Http\FormRequest;
use Illuminate\Support\Facades\Auth;
use Illuminate\Validation\ValidationException;

class LoginRequest extends FormRequest
{
    // Cualquiera puede intentar iniciar sesion; la validacion real se hace en
    // authenticate().
    public function authorize(): bool
    {
        return true;
    }

    // Credenciales basicas para autenticar por cookies con Sanctum.
    public function rules(): array
    {
        return [
            'email' => ['required', 'string', 'email'],
            'password' => ['required', 'string'],
            'remember' => ['sometimes', 'boolean'],
        ];
    }

    // Mensajes cortos y consistentes para la SPA.
    public function messages(): array
    {
        return [
            'email.required' => 'El correo es obligatorio.',
            'email.email' => 'El correo no tiene un formato valido.',
            'password.required' => 'La contrasena es obligatoria.',
        ];
    }

    // Intenta autenticar con el guard web, que es el que Sanctum reutiliza para
    // la sesion compartida con la SPA.
    public function authenticate(): void
    {
        if (! Auth::attempt($this->only('email', 'password'), $this->boolean('remember'))) {
            throw ValidationException::withMessages([
                'email' => 'Las credenciales no coinciden con nuestros registros.',
            ]);
        }

        // Rotamos la sesion para evitar fixation attacks y dejar el usuario listo.
        $this->session()->regenerate();
    }
}
