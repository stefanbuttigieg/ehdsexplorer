import { createFileRoute } from "@tanstack/react-router";
import handler from "@/lib/services/send-status-alert/index.server";

export const Route = createFileRoute("/api_/services_/send-status-alert")({
  server: { handlers: {
    POST: ({ request }) => handler(request),
    OPTIONS: ({ request }) => handler(request),
  } },
});
