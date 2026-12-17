import { createFileRoute } from "@tanstack/react-router";
import MaintenanceGuard from "@/components/MaintenanceGuard";
import AdminEuRegulationUpdatesPage from "@/pages/AdminEuRegulationUpdatesPage";

export const Route = createFileRoute("/admin_/eu-regulation-updates")({
  component: () => <MaintenanceGuard><AdminEuRegulationUpdatesPage /></MaintenanceGuard>,
});
