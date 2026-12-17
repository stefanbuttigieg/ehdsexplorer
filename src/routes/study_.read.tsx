import { createFileRoute } from "@tanstack/react-router";
import MaintenanceGuard from "@/components/MaintenanceGuard";
import StudyReadPage from "@/pages/StudyReadPage";

export const Route = createFileRoute("/study_/read")({
  component: () => <MaintenanceGuard><StudyReadPage /></MaintenanceGuard>,
});
