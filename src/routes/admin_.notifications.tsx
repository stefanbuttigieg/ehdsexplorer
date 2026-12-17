import { createFileRoute } from "@tanstack/react-router";
import MaintenanceGuard from "@/components/MaintenanceGuard";
import AdminNotificationsPage from "@/pages/AdminNotificationsPage";

export const Route = createFileRoute("/admin_/notifications")({
  component: () => <MaintenanceGuard><AdminNotificationsPage /></MaintenanceGuard>,
});
