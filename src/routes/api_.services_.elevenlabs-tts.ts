import { createFileRoute } from "@tanstack/react-router";
import handler from "@/lib/services/elevenlabs-tts/index.server";

export const Route = createFileRoute("/api_/services_/elevenlabs-tts")({
  server: { handlers: {
    POST: ({ request }) => handler(request),
    OPTIONS: ({ request }) => handler(request),
  } },
});
