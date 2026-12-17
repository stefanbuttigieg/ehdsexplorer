import { createFileRoute } from "@tanstack/react-router";
import handler from "@/lib/services/fetch-eurlex-body/index.server";

export const Route = createFileRoute("/api_/services_/fetch-eurlex-body")({
  server: { handlers: {
    POST: ({ request }) => handler(request),
    OPTIONS: ({ request }) => handler(request),
  } },
});
