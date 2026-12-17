import { createFileRoute } from "@tanstack/react-router";
import handler from "@/lib/services/elevenlabs-stt/index.server";

export const Route = createFileRoute("/api_/services_/elevenlabs-stt")({
  server: { handlers: {
    POST: ({ request }) => handler(request),
    OPTIONS: ({ request }) => handler(request),
  } },
});
