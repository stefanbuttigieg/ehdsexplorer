import { createFileRoute } from "@tanstack/react-router";
import MaintenanceGuard from "@/components/MaintenanceGuard";
import AdminHealthAuthoritiesPage from "@/pages/AdminHealthAuthoritiesPage";

export const Route = createFileRoute("/admin_/health-authorities")({
  component: () => <MaintenanceGuard><AdminHealthAuthoritiesPage /></MaintenanceGuard>,
});
