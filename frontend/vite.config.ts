import { writeFile } from "node:fs/promises";
import { defineConfig, type Plugin } from "vite";
import react from "@vitejs/plugin-react";
import tailwindcss from "@tailwindcss/vite";
import path from "path";

/** Keeps the pictures and the lists that fronts.html makes. Only while developing. */
const savePictures: Plugin = {
  name: "save-pictures",
  apply: "serve",
  configureServer({ middlewares }) {
    middlewares.use("/save-picture", async (request, response) => {
      const file = /^\/((?:fronts|insides)\/(?:[a-z0-9-]+\.webp|index\.json))$/.exec(request.url ?? "")?.[1];
      if (request.method !== "PUT" || !file) return void response.writeHead(400).end();
      const chunks: Buffer[] = [];
      for await (const chunk of request) chunks.push(chunk);
      await writeFile(path.resolve(__dirname, `src/modules/rack/${file}`), Buffer.concat(chunks));
      response.writeHead(204).end();
    });
  },
};

export default defineConfig({
  plugins: [react(), tailwindcss(), savePictures],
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
