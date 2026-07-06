import React from 'react';
import { createRoot } from 'react-dom/client';
import { BrowserRouter } from 'react-router-dom';
import './bootstrap';
import 'bootstrap/dist/js/bootstrap.bundle.min.js';
import App from './components/App';
import { AuthProvider } from './context/AuthContext';

const root = createRoot(document.getElementById('app'));

root.render(
    React.createElement(
        React.StrictMode,
        null,
        React.createElement(
            BrowserRouter,
            null,
            React.createElement(
                AuthProvider,
                null,
                React.createElement(App),
            ),
        ),
    ),
);
