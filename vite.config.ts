import { defineConfig } from "vite";
import react from "@vitejs/plugin-react";
import path from "path";
import { componentTagger } from "lovable-tagger";
import { mcpPlugin } from "@lovable.dev/mcp-js/stacks/supabase/vite";

// https://vitejs.dev/config/
export default defineConfig(({ mode }) => ({
  server: {
    host: "::",
    port: 8080,
  },
  plugins: [
    react(),
    mode === "development" && componentTagger(),
    mcpPlugin(),
  ].filter(Boolean),
  resolve: {
    alias: {
      "@": path.resolve(import.meta.dirname, "./src"),
    },
  },
  build: {
    cssCodeSplit: true,
    target: "es2020",
    rolldownOptions: {
      output: {
        // Use Vite 8 / Rolldown native `codeSplitting.groups` with
        // `includeDependenciesRecursively: false` so `react`, `react-dom`, and
        // `scheduler` never get hoisted into lazy chunks like `vendor-maps`.
        codeSplitting: {
          includeDependenciesRecursively: false,
          groups: [
            {
              name: "vendor-react",
              priority: 40,
              test: /[\\/]node_modules[\\/](react|react-dom|scheduler|react-is)[\\/]/,
            },
            {
              name: "vendor-query",
              priority: 30,
              test: /[\\/]node_modules[\\/]@tanstack[\\/](react-query|query-core)/,
            },
            {
              name: "vendor-router",
              priority: 30,
              test: /[\\/]node_modules[\\/](react-router|react-router-dom|@remix-run)[\\/]/,
            },
            {
              name: "vendor-radix",
              priority: 25,
              test: /[\\/]node_modules[\\/]@radix-ui[\\/]/,
            },
            {
              name: "vendor-icons",
              priority: 25,
              test: /[\\/]node_modules[\\/]lucide-react[\\/]/,
            },
            {
              name: "vendor-maps",
              priority: 20,
              test: /[\\/]node_modules[\\/](leaflet|react-leaflet|@react-leaflet)[\\/]/,
            },
            {
              name: "vendor-forms",
              priority: 20,
              test: /[\\/]node_modules[\\/](react-hook-form|@hookform|zod)[\\/]/,
            },
            {
              name: "vendor-carousel",
              priority: 20,
              test: /[\\/]node_modules[\\/]embla-carousel/,
            },
            {
              name: "vendor-charts",
              priority: 20,
              test: /[\\/]node_modules[\\/](recharts|d3-)/,
            },
            {
              name: "vendor-date",
              priority: 20,
              test: /[\\/]node_modules[\\/]date-fns[\\/]/,
            },
          ],
        },
      },
    },
  },
}));
