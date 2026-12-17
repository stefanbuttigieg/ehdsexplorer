import { createFileRoute } from "@tanstack/react-router";
import handler from "@/lib/services/generate-plain-language/index.server";

export const Route = createFileRoute("/api_/services_/generate-plain-language")({
  server: { handlers: {
    POST: ({ request }) => handler(request),
    OPTIONS: ({ request }) => handler(request),
  } },
});
