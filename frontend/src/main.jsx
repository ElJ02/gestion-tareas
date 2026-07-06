import React from 'react';
import { createRoot } from 'react-dom/client';
import { BrowserRouter } from 'react-router-dom';
import './bootstrap';
import 'bootstrap/dist/js/bootstrap.bundle.min.js';
import App from './components/App';
import { AuthProvider } from './context/AuthContext';
import './styles/app.css';

const root = createRoot(document.getElementById('app'));
const basename = import.meta.env.BASE_URL && import.meta.env.BASE_URL !== '/'
    ? import.meta.env.BASE_URL.replace(/\/$/, '')
    : undefined;

root.render(
    <React.StrictMode>
        <BrowserRouter basename={basename}>
            <AuthProvider>
                <App />
            </AuthProvider>
        </BrowserRouter>
    </React.StrictMode>,
);
