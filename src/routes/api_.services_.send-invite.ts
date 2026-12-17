import { createFileRoute } from "@tanstack/react-router";
import handler from "@/lib/services/send-invite/index.server";

export const Route = createFileRoute("/api_/services_/send-invite")({
  server: { handlers: {
    POST: ({ request }) => handler(request),
    OPTIONS: ({ request }) => handler(request),
  } },
});
