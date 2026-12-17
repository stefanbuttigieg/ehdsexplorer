import { createFileRoute } from "@tanstack/react-router";
import MaintenanceGuard from "@/components/MaintenanceGuard";
import AdminImplementingActDataTablesPage from "@/pages/AdminImplementingActDataTablesPage";

export const Route = createFileRoute("/admin_/ia-data-tables")({
  component: () => <MaintenanceGuard><AdminImplementingActDataTablesPage /></MaintenanceGuard>,
});
