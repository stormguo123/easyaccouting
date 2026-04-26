import { defineConfig } from 'vite';
import vue from '@vitejs/plugin-vue';
import path from 'node:path';
export default defineConfig({
    plugins: [vue()],
    resolve: {
        alias: { '@': path.resolve(__dirname, 'src') },
    },
    base: './',
    server: { host: true },
    build: {
        rollupOptions: {
            output: {
                manualChunks(id) {
                    if (id.includes('node_modules/echarts'))
                        return 'vendor-echarts';
                    if (id.includes('node_modules/element-plus'))
                        return 'vendor-element-plus';
                    if (id.includes('node_modules/pinia') || id.includes('node_modules/vue-router'))
                        return 'vendor-state-router';
                    if (id.includes('node_modules/vue'))
                        return 'vendor-vue';
                    return undefined;
                },
            },
        },
    },
});
