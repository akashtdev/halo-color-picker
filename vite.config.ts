import { resolve } from 'node:path';
import tailwind from '@tailwindcss/vite';
import react from '@vitejs/plugin-react';
import { defineConfig } from 'vite';
import dts from 'vite-plugin-dts';

export default defineConfig(({ mode }) => {
  if (mode === 'lib') {
    return {
      plugins: [
        react(),
        tailwind(),
        dts({ include: ['src'], rollupTypes: true, tsconfigPath: './tsconfig.json' }),
      ],
      build: {
        target: 'es2015',
        lib: {
          entry: resolve(__dirname, 'src/index.ts'),
          formats: ['es', 'cjs'],
          fileName: (format) => `index.${format === 'es' ? 'js' : 'cjs'}`,
        },
        rollupOptions: {
          external: ['react', 'react-dom', 'react/jsx-runtime'],
        },
        sourcemap: true,
        emptyOutDir: true,
      },
    };
  }

  return {
    plugins: [react(), tailwind()],
  };
});
