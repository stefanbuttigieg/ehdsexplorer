import { createFileRoute } from "@tanstack/react-router";
import MaintenanceGuard from "@/components/MaintenanceGuard";
import AdminApiLogsPage from "@/pages/AdminApiLogsPage";

export const Route = createFileRoute("/admin_/api-logs")({
  component: () => <MaintenanceGuard><AdminApiLogsPage /></MaintenanceGuard>,
});
