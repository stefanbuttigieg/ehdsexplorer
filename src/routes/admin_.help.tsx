import { createFileRoute } from "@tanstack/react-router";
import MaintenanceGuard from "@/components/MaintenanceGuard";
import AdminHelpCenterPage from "@/pages/AdminHelpCenterPage";

export const Route = createFileRoute("/admin_/help")({
  component: () => <MaintenanceGuard><AdminHelpCenterPage /></MaintenanceGuard>,
});
