import { resolve } from "node:path";

import { defineConfig } from "vitest/config";

const SHADER_FILE_PATTERN = /\.(glsl|frag|vert|vs|fs)$/;

export default defineConfig({
  plugins: [
    {
      name: "shader-raw-loader",
      transform(source, id) {
        if (!SHADER_FILE_PATTERN.test(id)) {
          return null;
        }

        return {
          code: `export default ${JSON.stringify(source)};`,
          map: null,
        };
      },
    },
  ],
  resolve: {
    alias: {
      "@": resolve(__dirname, "src"),
    },
  },
  test: {
    environment: "node",
    include: ["tests/**/*.test.ts"],
    clearMocks: true,
    restoreMocks: true,
  },
});
