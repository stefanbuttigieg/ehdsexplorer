import { createFileRoute } from "@tanstack/react-router";
import handler from "@/lib/services/etranslation-submit/index.server";

export const Route = createFileRoute("/api_/services_/etranslation-submit")({
  server: { handlers: {
    POST: ({ request }) => handler(request),
    OPTIONS: ({ request }) => handler(request),
  } },
});
