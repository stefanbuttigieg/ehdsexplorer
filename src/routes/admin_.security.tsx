import { createFileRoute } from "@tanstack/react-router";
import MaintenanceGuard from "@/components/MaintenanceGuard";
import AdminSecuritySettingsPage from "@/pages/AdminSecuritySettingsPage";

export const Route = createFileRoute("/admin_/security")({
  component: () => <MaintenanceGuard><AdminSecuritySettingsPage /></MaintenanceGuard>,
});
