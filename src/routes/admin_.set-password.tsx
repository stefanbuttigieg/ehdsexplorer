import { createFileRoute } from "@tanstack/react-router";
import MaintenanceGuard from "@/components/MaintenanceGuard";
import AdminSetPasswordPage from "@/pages/AdminSetPasswordPage";

export const Route = createFileRoute("/admin_/set-password")({
  component: () => <MaintenanceGuard><AdminSetPasswordPage /></MaintenanceGuard>,
});
