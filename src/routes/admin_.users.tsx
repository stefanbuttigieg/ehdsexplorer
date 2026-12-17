import { createFileRoute } from "@tanstack/react-router";
import MaintenanceGuard from "@/components/MaintenanceGuard";
import AdminUsersPage from "@/pages/AdminUsersPage";

export const Route = createFileRoute("/admin_/users")({
  component: () => <MaintenanceGuard><AdminUsersPage /></MaintenanceGuard>,
});
