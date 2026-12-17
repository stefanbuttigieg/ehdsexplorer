import { createFileRoute } from "@tanstack/react-router";
import handler from "@/lib/services/subscribe-implementing-act/index.server";

export const Route = createFileRoute("/api_/services_/subscribe-implementing-act")({
  server: { handlers: {
    POST: ({ request }) => handler(request),
    OPTIONS: ({ request }) => handler(request),
  } },
});
