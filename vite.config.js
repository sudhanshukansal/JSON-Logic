import { sveltekit } from "@sveltejs/kit/vite";
import { defineConfig } from "vite";
import viteCompression from "vite-plugin-compression";

export default defineConfig({
  plugins: [
    sveltekit(),

    // Enable gzip compression for production builds to reduce asset size
    viteCompression(),
  ],
  build: {
    // Minify output with terser for better compression
    minify: "terser",
    terserOptions: {
      compress: {
        drop_console: true, // Remove console logs in production
        drop_debugger: true, // Remove debugger statements
        pure_funcs: ["//console.log", "console.info", "console.debug"],
      },
    },
    // Optimize chunk size warning limit
    chunkSizeWarningLimit: 500,
    // Enable persistent cache for faster rebuilds
    cacheDir: "node_modules/.vite_cache",
    rollupOptions: {
      output: {
        manualChunks: {
          vendor: ["svelte", "svelte/internal"],
          // Add other large dependencies here for better chunk splitting
        },
        // Optimize chunk naming for better caching
        chunkFileNames: "assets/js/[name]-[hash].js",
        entryFileNames: "assets/js/[name]-[hash].js",
        assetFileNames: "assets/[ext]/[name]-[hash].[ext]",
      },
    },
    // Enable source maps based on environment variable for flexibility
    sourcemap: process.env.NODE_ENV !== "development",
  },
  // Optimize server performance
  server: {
    hmr: {
      overlay: true,
    },
    watch: {
      usePolling: false,
    },
  },
  // Optimize dependency pre-bundling
  optimizeDeps: {
    include: ["svelte", "@sveltejs/kit", "chart.js"],
  },
  // Improve CSS handling with dev sourcemaps
  css: {
    devSourcemap: true,
  },
});
