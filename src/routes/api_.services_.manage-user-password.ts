import { createFileRoute } from "@tanstack/react-router";
import handler from "@/lib/services/manage-user-password/index.server";

export const Route = createFileRoute("/api_/services_/manage-user-password")({
  server: { handlers: {
    POST: ({ request }) => handler(request),
    OPTIONS: ({ request }) => handler(request),
  } },
});
