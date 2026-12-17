import { createFileRoute } from "@tanstack/react-router";
import MaintenanceGuard from "@/components/MaintenanceGuard";
import AdminFaqDataTablesPage from "@/pages/AdminFaqDataTablesPage";

export const Route = createFileRoute("/admin_/faq-data-tables")({
  component: () => <MaintenanceGuard><AdminFaqDataTablesPage /></MaintenanceGuard>,
});
