import { createFileRoute } from "@tanstack/react-router";
import handler from "@/lib/services/translate-ui-strings/index.server";

export const Route = createFileRoute("/api_/services_/translate-ui-strings")({
  server: { handlers: {
    POST: ({ request }) => handler(request),
    OPTIONS: ({ request }) => handler(request),
  } },
});
