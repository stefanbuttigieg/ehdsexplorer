import { createFileRoute } from "@tanstack/react-router";
import handler from "@/lib/services/send-verification-email/index.server";

export const Route = createFileRoute("/api_/services_/send-verification-email")({
  server: { handlers: {
    POST: ({ request }) => handler(request),
    OPTIONS: ({ request }) => handler(request),
  } },
});
