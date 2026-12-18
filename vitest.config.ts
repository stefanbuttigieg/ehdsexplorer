import { defineConfig } from "vitest/config";
import react from "@vitejs/plugin-react";
import path from "node:path";

export default defineConfig({
  plugins: [react()],
  test: {
    environment: "jsdom",
    globals: true,
    setupFiles: ["./src/test/setup.ts"],
    include: ["src/**/*.{test,spec}.{ts,tsx}"],
    // These focused backend suites use Bun APIs and are run with bun test.
    exclude: ["src/lib/implementation-agent.test.ts", "src/lib/mfa-policy.test.ts", "src/lib/mfa-monitoring.test.tsx", "src/lib/mcp/faq-content.test.ts", "src/lib/staleBundleRecovery.test.ts"],
  },
  resolve: {
    alias: { "@": path.resolve(__dirname, "./src") },
  },
});
