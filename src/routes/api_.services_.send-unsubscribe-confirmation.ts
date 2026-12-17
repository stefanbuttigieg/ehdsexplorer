import { createFileRoute } from "@tanstack/react-router";
import handler from "@/lib/services/send-unsubscribe-confirmation/index.server";

export const Route = createFileRoute("/api_/services_/send-unsubscribe-confirmation")({
  server: { handlers: {
    POST: ({ request }) => handler(request),
    OPTIONS: ({ request }) => handler(request),
  } },
});
