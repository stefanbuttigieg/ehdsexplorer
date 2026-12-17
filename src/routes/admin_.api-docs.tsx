import { createFileRoute } from "@tanstack/react-router";
import MaintenanceGuard from "@/components/MaintenanceGuard";
import AdminApiDocsPage from "@/pages/AdminApiDocsPage";

export const Route = createFileRoute("/admin_/api-docs")({
  component: () => <MaintenanceGuard><AdminApiDocsPage /></MaintenanceGuard>,
});
