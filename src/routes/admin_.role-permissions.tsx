import { createFileRoute } from "@tanstack/react-router";
import MaintenanceGuard from "@/components/MaintenanceGuard";
import AdminRolePermissionsPage from "@/pages/AdminRolePermissionsPage";

export const Route = createFileRoute("/admin_/role-permissions")({
  component: () => <MaintenanceGuard><AdminRolePermissionsPage /></MaintenanceGuard>,
});
