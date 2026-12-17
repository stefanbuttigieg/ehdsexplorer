import { createFileRoute } from "@tanstack/react-router";
import MaintenanceGuard from "@/components/MaintenanceGuard";
import AdminEhdsiKpisPage from "@/pages/AdminEhdsiKpisPage";

export const Route = createFileRoute("/admin_/ehdsi-kpis")({
  component: () => <MaintenanceGuard><AdminEhdsiKpisPage /></MaintenanceGuard>,
});
