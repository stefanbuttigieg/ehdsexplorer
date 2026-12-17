import { createFileRoute } from "@tanstack/react-router";
import MaintenanceGuard from "@/components/MaintenanceGuard";
import AiAssistantsPage from "@/pages/AiAssistantsPage";

export const Route = createFileRoute("/ai-assistants")({
  component: () => <MaintenanceGuard><AiAssistantsPage /></MaintenanceGuard>,
});
