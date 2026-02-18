import { defineConfig, loadEnv } from 'vite';
import react from '@vitejs/plugin-react';

export default defineConfig(({ mode }) => {
    const fileEnv = loadEnv(mode, process.cwd(), '');
    return {
        server: {
            port: 3005,
            host: '0.0.0.0',
        },
        plugins: [react()],
        define: {
            '__GEMINI_KEY__': JSON.stringify(fileEnv.GEMINI_KEY || process.env.GEMINI_KEY || ''),
            '__APIFY_TOKEN__': JSON.stringify(fileEnv.APIFY_TOKEN || process.env.APIFY_TOKEN || ''),
        },
    };
});
