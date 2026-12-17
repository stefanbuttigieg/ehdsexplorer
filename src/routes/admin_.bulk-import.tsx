import { createFileRoute } from "@tanstack/react-router";
import MaintenanceGuard from "@/components/MaintenanceGuard";
import AdminBulkImportPage from "@/pages/AdminBulkImportPage";

export const Route = createFileRoute("/admin_/bulk-import")({
  component: () => <MaintenanceGuard><AdminBulkImportPage /></MaintenanceGuard>,
});
