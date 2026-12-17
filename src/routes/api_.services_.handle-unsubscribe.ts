import { createFileRoute } from "@tanstack/react-router";
import handler from "@/lib/services/handle-unsubscribe/index.server";

export const Route = createFileRoute("/api_/services_/handle-unsubscribe")({
  server: { handlers: {
    POST: ({ request }) => handler(request),
    OPTIONS: ({ request }) => handler(request),
  } },
});
