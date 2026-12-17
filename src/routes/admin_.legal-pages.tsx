import { createFileRoute } from "@tanstack/react-router";
import MaintenanceGuard from "@/components/MaintenanceGuard";
import AdminLegalPagesPage from "@/pages/AdminLegalPagesPage";

export const Route = createFileRoute("/admin_/legal-pages")({
  component: () => <MaintenanceGuard><AdminLegalPagesPage /></MaintenanceGuard>,
});
