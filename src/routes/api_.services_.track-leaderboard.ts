import { createFileRoute } from "@tanstack/react-router";
import handler from "@/lib/services/track-leaderboard/index.server";

export const Route = createFileRoute("/api_/services_/track-leaderboard")({
  server: { handlers: {
    POST: ({ request }) => handler(request),
    OPTIONS: ({ request }) => handler(request),
  } },
});
