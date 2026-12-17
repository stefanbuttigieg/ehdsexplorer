import { createFileRoute } from "@tanstack/react-router";
import handler from "@/lib/services/generate-product-updates/index.server";

export const Route = createFileRoute("/api_/services_/generate-product-updates")({
  server: { handlers: {
    POST: ({ request }) => handler(request),
    OPTIONS: ({ request }) => handler(request),
  } },
});
