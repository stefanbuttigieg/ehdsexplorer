import { createFileRoute } from "@tanstack/react-router";
import MaintenanceGuard from "@/components/MaintenanceGuard";
import AdminCountryAssignmentsPage from "@/pages/AdminCountryAssignmentsPage";

export const Route = createFileRoute("/admin_/country-assignments")({
  component: () => <MaintenanceGuard><AdminCountryAssignmentsPage /></MaintenanceGuard>,
});
