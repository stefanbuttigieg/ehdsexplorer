import { createFileRoute } from "@tanstack/react-router";
import handler from "@/lib/services/get-umami-config/index.server";

export const Route = createFileRoute("/api_/services_/get-umami-config")({
  server: { handlers: {
    POST: ({ request }) => handler(request),
    OPTIONS: ({ request }) => handler(request),
  } },
});
