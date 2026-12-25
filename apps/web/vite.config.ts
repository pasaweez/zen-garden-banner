import tailwindcss from '@tailwindcss/vite';
import { lingui } from '@lingui/vite-plugin';
import { tanstackRouter } from '@tanstack/router-plugin/vite';
import react from '@vitejs/plugin-react';
import { defineConfig } from 'vite';
export default defineConfig({
  resolve:{alias:{'@':`${import.meta.dirname}/src`}},
  plugins:[tanstackRouter({target:'react',autoCodeSplitting:true,generatedRouteTree:'./src/routeTree.gen.ts'}),react(),lingui({macroTransform:true,failOnMissing:true,failOnCompileError:true}),tailwindcss()],
  server:{port:5173,strictPort:true,proxy:{'/api':'http://127.0.0.1:4810'}},
});
