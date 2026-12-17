import { createFileRoute } from "@tanstack/react-router";
import handler from "@/lib/services/get-posthog-analytics/index.server";

export const Route = createFileRoute("/api_/services_/get-posthog-analytics")({
  server: { handlers: {
    POST: ({ request }) => handler(request),
    OPTIONS: ({ request }) => handler(request),
  } },
});
