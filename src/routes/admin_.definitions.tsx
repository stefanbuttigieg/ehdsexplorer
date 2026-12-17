import { createFileRoute } from "@tanstack/react-router";
import MaintenanceGuard from "@/components/MaintenanceGuard";
import AdminDefinitionsPage from "@/pages/AdminDefinitionsPage";

export const Route = createFileRoute("/admin_/definitions")({
  component: () => <MaintenanceGuard><AdminDefinitionsPage /></MaintenanceGuard>,
});
