import { createFileRoute } from "@tanstack/react-router";
import MaintenanceGuard from "@/components/MaintenanceGuard";
import AdminCrossRegulationPage from "@/pages/AdminCrossRegulationPage";

export const Route = createFileRoute("/admin_/cross-regulation")({
  component: () => <MaintenanceGuard><AdminCrossRegulationPage /></MaintenanceGuard>,
});
