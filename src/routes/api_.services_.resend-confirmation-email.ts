import { createFileRoute } from "@tanstack/react-router";
import handler from "@/lib/services/resend-confirmation-email/index.server";

export const Route = createFileRoute("/api_/services_/resend-confirmation-email")({
  server: { handlers: {
    POST: ({ request }) => handler(request),
    OPTIONS: ({ request }) => handler(request),
  } },
});
