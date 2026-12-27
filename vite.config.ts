import { defineConfig, type Plugin } from "vite";
import react from "@vitejs/plugin-react";
import path from "node:path";
import fs from "node:fs";
import zlib from "node:zlib";
import { componentTagger } from "lovable-tagger";
import { mcpPlugin } from "@lovable.dev/mcp-js/stacks/supabase/vite";

const COMPRESSIBLE_EXT_RE = /\.(js|css|svg|html)$/i;

/** Pre-compresses built static text assets into `.gz` and `.br` for Nginx `gzip_static`. */
function precompressAssetsPlugin(): Plugin {
  let outDir = "dist";
  return {
    name: "precompress-static-assets",
    apply: "build",
    configResolved(config) {
      outDir = config.build.outDir;
    },
    closeBundle() {
      const root = path.resolve(import.meta.dirname, outDir);
      if (!fs.existsSync(root)) return;

      const walk = (dir: string) => {
        for (const entry of fs.readdirSync(dir, { withFileTypes: true })) {
          const full = path.join(dir, entry.name);
          if (entry.isDirectory()) {
            walk(full);
            continue;
          }
          if (!COMPRESSIBLE_EXT_RE.test(entry.name)) continue;
          const raw = fs.readFileSync(full);
          if (raw.byteLength < 256) continue;

          const gz = zlib.gzipSync(raw, { level: 9 });
          if (gz.byteLength < raw.byteLength) {
            fs.writeFileSync(`${full}.gz`, gz);
          }

          const br = zlib.brotliCompressSync(raw, {
            params: { [zlib.constants.BROTLI_PARAM_QUALITY]: 11 },
          });
          if (br.byteLength < raw.byteLength) {
            fs.writeFileSync(`${full}.br`, br);
          }
        }
      };

      walk(root);
    },
  };
}

// https://vitejs.dev/config/
export default defineConfig(({ mode }) => ({
  server: {
    host: "::",
    port: 8080,
  },
  plugins: [
    react(),
    mode === "development" && componentTagger(),
    mode === "development" && mcpPlugin(),
    precompressAssetsPlugin(),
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
              test: /[\\/]node_modules[\\/]@radix-ui[\\/]react-(?!slot\b|compose-refs\b)/,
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
