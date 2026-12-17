import { createFileRoute } from "@tanstack/react-router";
import handler from "@/lib/services/get-umami-analytics/index.server";

export const Route = createFileRoute("/api_/services_/get-umami-analytics")({
  server: { handlers: {
    POST: ({ request }) => handler(request),
    OPTIONS: ({ request }) => handler(request),
  } },
});
