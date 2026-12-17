import { createFileRoute } from "@tanstack/react-router";
import handler from "@/lib/services/ehds-assistant/index.server";

export const Route = createFileRoute("/api_/services_/ehds-assistant")({
  server: { handlers: {
    POST: ({ request }) => handler(request),
    OPTIONS: ({ request }) => handler(request),
  } },
});
