import { createFileRoute } from "@tanstack/react-router";
import MaintenanceGuard from "@/components/MaintenanceGuard";
import AdminEmailTemplatesPage from "@/pages/AdminEmailTemplatesPage";

export const Route = createFileRoute("/admin_/email-templates")({
  component: () => <MaintenanceGuard><AdminEmailTemplatesPage /></MaintenanceGuard>,
});
