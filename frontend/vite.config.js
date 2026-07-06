import { defineConfig, loadEnv } from 'vite';
import react from '@vitejs/plugin-react';
import { dirname, resolve } from 'node:path';
import { fileURLToPath } from 'node:url';

const __dirname = dirname(fileURLToPath(import.meta.url));

export default defineConfig(({ mode }) => {
    const env = loadEnv(mode, __dirname, '');
    const backendTarget = env.VITE_BACKEND_URL || 'http://127.0.0.1:8000';

    return {
        root: __dirname,
        appType: 'spa',
        plugins: [react()],
        build: {
            outDir: resolve(__dirname, 'dist'),
            emptyOutDir: true,
        },
        server: {
            host: '0.0.0.0',
            port: Number(env.VITE_PORT || 5173),
            strictPort: true,
            proxy: {
                '/api': {
                    target: backendTarget,
                    changeOrigin: true,
                    secure: false,
                },
                '/sanctum': {
                    target: backendTarget,
                    changeOrigin: true,
                    secure: false,
                },
                '/login': {
                    target: backendTarget,
                    changeOrigin: true,
                    secure: false,
                },
                '/logout': {
                    target: backendTarget,
                    changeOrigin: true,
                    secure: false,
                },
            },
        },
        preview: {
            host: '0.0.0.0',
            port: Number(env.VITE_PREVIEW_PORT || 4173),
            strictPort: true,
        },
    };
});
