import { createFileRoute } from "@tanstack/react-router";
import MaintenanceGuard from "@/components/MaintenanceGuard";
import AssistantPage from "@/pages/AssistantPage";

export const Route = createFileRoute("/assistant")({
  component: () => <MaintenanceGuard><AssistantPage /></MaintenanceGuard>,
});
