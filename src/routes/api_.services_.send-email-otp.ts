import { createFileRoute } from "@tanstack/react-router";
import handler from "@/lib/services/send-email-otp/index.server";

export const Route = createFileRoute("/api_/services_/send-email-otp")({
  server: { handlers: {
    POST: ({ request }) => handler(request),
    OPTIONS: ({ request }) => handler(request),
  } },
});
