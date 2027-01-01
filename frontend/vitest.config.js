import { defineConfig } from "vitest/config";
import react from "@vitejs/plugin-react";
import path from "node:path";

const artifactDir = process.env.PDK_ARTIFACT_DIR;

// Config Vitest terpisah dari vite.config.js (yang khusus build produksi).
// Plugin react() mengaktifkan automatic JSX runtime agar tak perlu impor React.
export default defineConfig({
  plugins: [react()],
  ...(artifactDir ? { cacheDir: path.join(artifactDir, "vite-cache") } : {}),
  test: {
    ...(artifactDir
      ? {
          reporters: ["default", "junit"],
          outputFile: { junit: path.join(artifactDir, "frontend-junit.xml") },
          coverage: { reportsDirectory: path.join(artifactDir, "coverage") },
        }
      : {}),
    environment: "jsdom",
    // Limit jsdom workers to avoid memory and I/O contention on local machines.
    maxWorkers: 2,
    globals: true,
    include: ["src/**/*.{test,spec}.{js,jsx}"],
    css: false,
  },
});
