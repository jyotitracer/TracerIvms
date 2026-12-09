import legacy from '@vitejs/plugin-legacy';
import vue from '@vitejs/plugin-vue';
import path from 'path';
import { defineConfig } from 'vite';
import babel from 'vite-plugin-babel';
import dotenv from 'dotenv';
import { execSync } from 'node:child_process';
import { readFileSync } from 'node:fs';

dotenv.config();

const packageVersion = JSON.parse(
  readFileSync(path.resolve(__dirname, 'package.json'), 'utf8')
).version as string;

const now = new Date();
const buildDate = [
  now.getFullYear(),
  String(now.getMonth() + 1).padStart(2, '0'),
  String(now.getDate()).padStart(2, '0'),
].join('-');

let gitHash = 'dev';
try {
  gitHash = execSync('git rev-parse --short HEAD', {
    cwd: __dirname,
    stdio: ['ignore', 'pipe', 'ignore'],
  }).toString().trim() || 'dev';
} catch {
  gitHash = 'dev';
}

export default defineConfig({
  define: {
    __APP_VERSION__: JSON.stringify(packageVersion),
    __BUILD_DATE__: JSON.stringify(buildDate),
    __GIT_HASH__: JSON.stringify(gitHash),
  },

  plugins: [
    vue(),
    babel({
      babelConfig: {
        plugins: ['@babel/plugin-syntax-top-level-await'],
      },
    }),
    legacy(),
    
  ],
  resolve: {
    alias: {
      '@': path.resolve(__dirname, './src'),
    },
  },



  //manually added for style
  css: {
    preprocessorOptions: {
      scss: {
        // Additional SCSS configuration if required
        additionalData: `@import "@/styles/global.scss";` // Example of importing global styles
      },
    },
  },

  //
  build: {
    target: ['chrome89', 'edge89', 'firefox89', 'safari15',"chrome64", "edge79", "es2020", "firefox67", "safari12"], // Specify browsers
  
  },

});
