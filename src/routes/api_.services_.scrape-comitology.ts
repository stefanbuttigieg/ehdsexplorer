import { createFileRoute } from "@tanstack/react-router";
import handler from "@/lib/services/scrape-comitology/index.server";

export const Route = createFileRoute("/api_/services_/scrape-comitology")({
  server: { handlers: {
    POST: ({ request }) => handler(request),
    OPTIONS: ({ request }) => handler(request),
  } },
});
