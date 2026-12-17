import { createFileRoute } from "@tanstack/react-router";
import MaintenanceGuard from "@/components/MaintenanceGuard";
import AdminObligationsPage from "@/pages/AdminObligationsPage";

export const Route = createFileRoute("/admin_/obligations")({
  component: () => <MaintenanceGuard><AdminObligationsPage /></MaintenanceGuard>,
});
