import { createFileRoute } from "@tanstack/react-router";
import handler from "@/lib/services/generate-comic-panel/index.server";

export const Route = createFileRoute("/api_/services_/generate-comic-panel")({
  server: { handlers: {
    POST: ({ request }) => handler(request),
    OPTIONS: ({ request }) => handler(request),
  } },
});
