import { createFileRoute } from "@tanstack/react-router";
import handler from "@/lib/services/generate-newsletter-draft/index.server";

export const Route = createFileRoute("/api_/services_/generate-newsletter-draft")({
  server: { handlers: {
    POST: ({ request }) => handler(request),
    OPTIONS: ({ request }) => handler(request),
  } },
});
