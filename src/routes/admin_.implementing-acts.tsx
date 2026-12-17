import { createFileRoute } from "@tanstack/react-router";
import MaintenanceGuard from "@/components/MaintenanceGuard";
import AdminImplementingActsPage from "@/pages/AdminImplementingActsPage";

export const Route = createFileRoute("/admin_/implementing-acts")({
  component: () => <MaintenanceGuard><AdminImplementingActsPage /></MaintenanceGuard>,
});
