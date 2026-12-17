import { createFileRoute } from "@tanstack/react-router";
import MaintenanceGuard from "@/components/MaintenanceGuard";
import StudyModePage from "@/pages/StudyModePage";

export const Route = createFileRoute("/study")({
  component: () => <MaintenanceGuard><StudyModePage /></MaintenanceGuard>,
});
