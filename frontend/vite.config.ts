import { writeFile } from "node:fs/promises";
import { defineConfig, type Plugin } from "vite";
import react from "@vitejs/plugin-react";
import tailwindcss from "@tailwindcss/vite";
import path from "path";

/** Keeps the pictures and the list that fronts.html makes. Only while developing. */
const saveFronts: Plugin = {
  name: "save-fronts",
  apply: "serve",
  configureServer({ middlewares }) {
    middlewares.use("/save-front", async (request, response) => {
      const file = /^\/([a-z0-9-]+\.webp|index\.json)$/.exec(request.url ?? "")?.[1];
      if (request.method !== "PUT" || !file) return void response.writeHead(400).end();
      const chunks: Buffer[] = [];
      for await (const chunk of request) chunks.push(chunk);
      await writeFile(path.resolve(__dirname, `src/modules/rack/fronts/${file}`), Buffer.concat(chunks));
      response.writeHead(204).end();
    });
  },
};

export default defineConfig({
  plugins: [react(), tailwindcss(), saveFronts],
  resolve: {
    alias: {
      "@": path.resolve(__dirname, "./src"),
    },
  },
  server: {
    port: 5173,
    proxy: {
      "/api": "http://localhost:3000",
      "/ws": {
        target: "ws://localhost:3000",
        ws: true,
      },
    },
  },
  build: {
    outDir: "dist",
    emptyOutDir: true,
  },
});
