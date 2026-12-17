import { createFileRoute } from "@tanstack/react-router";
import MaintenanceGuard from "@/components/MaintenanceGuard";
import TeamsPage from "@/pages/TeamsPage";

export const Route = createFileRoute("/teams")({
  component: () => <MaintenanceGuard><TeamsPage /></MaintenanceGuard>,
});
