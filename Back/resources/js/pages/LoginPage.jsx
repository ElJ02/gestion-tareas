import { useState } from 'react';
import { Navigate, useNavigate } from 'react-router-dom';
import LoadingScreen from '../components/LoadingScreen';
import { useAuth } from '../context/AuthContext';
import { getApiErrorMessage } from '../api/client';

export default function LoginPage() {
    const { login, user, isLoading } = useAuth();
    const navigate = useNavigate();
    const [form, setForm] = useState({
        // Credenciales de demo para que el login funcione apenas se abre la app.
        email: 'admin@tareas.test',
        password: 'password',
        remember: true,
    });
    const [loading, setLoading] = useState(false);
    const [error, setError] = useState('');

    if (isLoading) {
        return <LoadingScreen label="Preparando tu acceso..." />;
    }

    if (user) {
        return <Navigate to="/" replace />;
    }

    // Manejamos inputs controlados para reutilizar el mismo formulario tanto en
    // demos como en cuentas reales.
    const handleChange = (event) => {
        const { name, value, type, checked } = event.target;
        setForm((current) => ({
            ...current,
            [name]: type === 'checkbox' ? checked : value,
        }));
    };

    const handleSubmit = async (event) => {
        event.preventDefault();
        setLoading(true);
        setError('');

        try {
            // `login` primero obtiene el cookie CSRF y luego pega a /login.
            await login(form);
            navigate('/', { replace: true });
        } catch (requestError) {
            setError(getApiErrorMessage(requestError, 'No pudimos iniciar sesion.'));
        } finally {
            setLoading(false);
        }
    };

    return (
        <div className="login-layout">
            {/* Lado visual del login: comunica el valor del sistema y muestra
                las credenciales demo para acelerar las pruebas manuales. */}
            <section className="login-hero d-flex flex-column justify-content-between">
                <div>
                    <div className="d-flex align-items-center gap-3 mb-4">
                        <span className="app-brand-mark">GT</span>
                        <div>
                            <small className="d-block">Sistema de Tareas</small>
                            <strong>Gestion colaborativa</strong>
                        </div>
                    </div>

                    <h1 className="hero-title">Ordena el trabajo, confirma avances y cierra tareas sin ambigüedad.</h1>
                    <p className="hero-copy mt-3">
                        La interfaz esta pensada para equipos chicos y medianos: tareas compartidas,
                        roles claros y un flujo de confirmacion que impide completar algo antes de tiempo.
                    </p>
                </div>

                <div className="row g-3 mt-4">
                    <div className="col-sm-6">
                        <div className="glass-card bg-white bg-opacity-10 text-white p-3 h-100">
                            <p className="text-uppercase small mb-1 opacity-75">Admin demo</p>
                            <strong className="d-block">admin@tareas.test</strong>
                            <span className="opacity-75">password</span>
                        </div>
                    </div>
                    <div className="col-sm-6">
                        <div className="glass-card bg-white bg-opacity-10 text-white p-3 h-100">
                            <p className="text-uppercase small mb-1 opacity-75">Usuario demo</p>
                            <strong className="d-block">ana@tareas.test</strong>
                            <span className="opacity-75">password</span>
                        </div>
                    </div>
                </div>
            </section>

            {/* Panel de acceso: toma las credenciales, ejecuta login y navega al
                dashboard cuando la autenticacion fue exitosa. */}
            <section className="login-panel">
                <div className="login-card">
                    <div className="glass-card p-4 p-lg-5">
                        <p className="page-eyebrow">Acceso</p>
                        <h2 className="page-title mb-2">Ingresar al sistema</h2>
                        <p className="page-subtitle mb-4">Usa una cuenta de prueba o la que te haya creado el administrador.</p>

                        {error ? <div className="alert alert-danger">{error}</div> : null}

                        <form className="d-grid gap-3" onSubmit={handleSubmit}>
                            <div>
                                <label className="form-label" htmlFor="email">Correo</label>
                                <input
                                    id="email"
                                    name="email"
                                    type="email"
                                    className="form-control"
                                    value={form.email}
                                    onChange={handleChange}
                                    autoComplete="email"
                                    required
                                />
                            </div>

                            <div>
                                <label className="form-label" htmlFor="password">Contrasena</label>
                                <input
                                    id="password"
                                    name="password"
                                    type="password"
                                    className="form-control"
                                    value={form.password}
                                    onChange={handleChange}
                                    autoComplete="current-password"
                                    required
                                />
                            </div>

                            <div className="form-check">
                                <input
                                    id="remember"
                                    name="remember"
                                    type="checkbox"
                                    className="form-check-input"
                                    checked={form.remember}
                                    onChange={handleChange}
                                />
                                <label className="form-check-label" htmlFor="remember">
                                    Recordarme en este equipo
                                </label>
                            </div>

                            <button type="submit" className="btn btn-primary btn-lg" disabled={loading}>
                                {loading ? 'Ingresando...' : 'Entrar'}
                            </button>
                        </form>
                    </div>
                </div>
            </section>
        </div>
    );
}
