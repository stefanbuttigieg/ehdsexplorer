import { createFileRoute } from "@tanstack/react-router";
import MaintenanceGuard from "@/components/MaintenanceGuard";
import AdminJointActionDeliverablesPage from "@/pages/AdminJointActionDeliverablesPage";

export const Route = createFileRoute("/admin_/joint-action-deliverables")({
  component: () => <MaintenanceGuard><AdminJointActionDeliverablesPage /></MaintenanceGuard>,
});
