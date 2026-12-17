import { createFileRoute } from "@tanstack/react-router";
import MaintenanceGuard from "@/components/MaintenanceGuard";
import AdminAuthPage from "@/pages/AdminAuthPage";

export const Route = createFileRoute("/admin_/auth")({
  component: () => <MaintenanceGuard><AdminAuthPage /></MaintenanceGuard>,
});
