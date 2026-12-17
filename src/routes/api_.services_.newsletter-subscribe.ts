import { createFileRoute } from "@tanstack/react-router";
import handler from "@/lib/services/newsletter-subscribe/index.server";

export const Route = createFileRoute("/api_/services_/newsletter-subscribe")({
  server: { handlers: {
    POST: ({ request }) => handler(request),
    OPTIONS: ({ request }) => handler(request),
  } },
});
