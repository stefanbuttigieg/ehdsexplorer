import { createFileRoute } from "@tanstack/react-router";
import handler from "@/lib/services/check-eu-regulation-updates/index.server";

export const Route = createFileRoute("/api_/services_/check-eu-regulation-updates")({
  server: { handlers: {
    POST: ({ request }) => handler(request),
    OPTIONS: ({ request }) => handler(request),
  } },
});
