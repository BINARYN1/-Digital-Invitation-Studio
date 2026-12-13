import { defineConfig } from 'vite';
import react from '@vitejs/plugin-react';
export default defineConfig({
    plugins: [react()],
    server: {
        host: '127.0.0.1',
        port: 5173,
    },
    preview: {
        host: '127.0.0.1',
        port: 4173,
    },
    build: {
        target: 'es2020',
        rollupOptions: {
            output: {
                manualChunks: {
                    three: ['three', '@react-three/fiber'],
                    // Framework and data clients change far less often than product code,
                    // so they keep their own long-lived chunks.
                    react: ['react', 'react-dom', 'react-router-dom'],
                    supabase: ['@supabase/supabase-js'],
                },
            },
        },
    },
});
