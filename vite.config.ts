import { defineConfig } from "vite";

export default defineConfig({
  build: {
    lib: {
      entry: "src/json-table-card.ts",
      name: "JsonTableCard",
      fileName: "json-table-card",
      formats: ["es"]
    }
  },
  test: {
    environment: "node"
  }
});
