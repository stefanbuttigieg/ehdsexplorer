import { createFileRoute } from "@tanstack/react-router";
import MaintenanceGuard from "@/components/MaintenanceGuard";
import AdminAnnexesPage from "@/pages/AdminAnnexesPage";

export const Route = createFileRoute("/admin_/annexes")({
  component: () => <MaintenanceGuard><AdminAnnexesPage /></MaintenanceGuard>,
});
