import { NavLink, Outlet, useNavigate } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';
import { getInitials } from '../utils/display';

export default function AppShell() {
    const { user, logout, isAdmin } = useAuth();
    const navigate = useNavigate();

    const handleLogout = async () => {
        // La sesion se destruye en backend y luego redirigimos al login para que
        // el usuario no quede parado en una ruta protegida.
        await logout();
        navigate('/login', { replace: true });
    };

    // El menu se arma segun el rol: Usuarios solo aparece para administradores.
    const navItems = [
        { to: '/', label: 'Panel', end: true },
        { to: '/tasks', label: 'Tareas' },
        ...(isAdmin ? [{ to: '/users', label: 'Usuarios' }] : []),
    ];

    return (
        <div className="app-shell">
            <nav className="navbar navbar-expand-lg navbar-dark app-navbar sticky-top">
                <div className="container-fluid px-3 px-lg-4">
                    <NavLink to="/" className="navbar-brand d-flex align-items-center gap-3">
                        <span className="app-brand-mark">GT</span>
                        <span className="app-brand-copy">
                            <small className="d-block">Sistema colaborativo</small>
                            <strong>Tareas y seguimiento</strong>
                        </span>
                    </NavLink>

                    <button
                        className="navbar-toggler"
                        type="button"
                        data-bs-toggle="collapse"
                        data-bs-target="#mainNavbar"
                        aria-controls="mainNavbar"
                        aria-expanded="false"
                        aria-label="Alternar navegacion"
                    >
                        <span className="navbar-toggler-icon" />
                    </button>

                    <div className="collapse navbar-collapse mt-3 mt-lg-0" id="mainNavbar">
                        <ul className="navbar-nav me-auto mb-2 mb-lg-0 gap-lg-1">
                            {navItems.map((item) => (
                                <li key={item.to} className="nav-item">
                                    <NavLink
                                        to={item.to}
                                        end={item.end}
                                        className={({ isActive }) => `nav-link app-nav-link ${isActive ? 'active' : ''}`}
                                    >
                                        {item.label}
                                    </NavLink>
                                </li>
                            ))}
                        </ul>

                        <div className="d-flex flex-column flex-lg-row align-items-lg-center gap-3">
                            {/* Chip de usuario construido con datos de AuthContext. */}
                            <div className="user-chip">
                                <span className="avatar-badge">{getInitials(user?.name || 'U')}</span>
                                <span>
                                    <strong className="d-block">{user?.name}</strong>
                                    <small>{isAdmin ? 'Administrador' : 'Usuario estandar'}</small>
                                </span>
                            </div>

                            <button type="button" className="btn btn-outline-light btn-sm" onClick={handleLogout}>
                                Cerrar sesion
                            </button>
                        </div>
                    </div>
                </div>
            </nav>

            <main className="workspace-main container-fluid px-3 px-lg-4 py-4">
                <div className="page-shell">
                    <Outlet />
                </div>
            </main>
        </div>
    );
}
