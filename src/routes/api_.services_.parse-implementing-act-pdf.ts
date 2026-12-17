import { createFileRoute } from "@tanstack/react-router";
import handler from "@/lib/services/parse-implementing-act-pdf/index.server";

export const Route = createFileRoute("/api_/services_/parse-implementing-act-pdf")({
  server: { handlers: {
    POST: ({ request }) => handler(request),
    OPTIONS: ({ request }) => handler(request),
  } },
});
