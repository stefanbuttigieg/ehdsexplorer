import { createFileRoute } from "@tanstack/react-router";
import MaintenanceGuard from "@/components/MaintenanceGuard";
import AdminResourcesPage from "@/pages/AdminResourcesPage";

export const Route = createFileRoute("/admin_/resources")({
  component: () => <MaintenanceGuard><AdminResourcesPage /></MaintenanceGuard>,
});
