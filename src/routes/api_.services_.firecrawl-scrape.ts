import { createFileRoute } from "@tanstack/react-router";
import handler from "@/lib/services/firecrawl-scrape/index.server";

export const Route = createFileRoute("/api_/services_/firecrawl-scrape")({
  server: { handlers: {
    POST: ({ request }) => handler(request),
    OPTIONS: ({ request }) => handler(request),
  } },
});
