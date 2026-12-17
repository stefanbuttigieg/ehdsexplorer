import { createFileRoute } from "@tanstack/react-router";
import handler from "@/lib/services/submit-feedback/index.server";

export const Route = createFileRoute("/api_/services_/submit-feedback")({
  server: { handlers: {
    POST: ({ request }) => handler(request),
    OPTIONS: ({ request }) => handler(request),
  } },
});
