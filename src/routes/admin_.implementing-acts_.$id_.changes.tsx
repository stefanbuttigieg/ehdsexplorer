import { createFileRoute } from "@tanstack/react-router";
import MaintenanceGuard from "@/components/MaintenanceGuard";
import AdminImplementingActChangesPage from "@/pages/AdminImplementingActChangesPage";

export const Route = createFileRoute("/admin_/implementing-acts_/$id_/changes")({
  component: () => <MaintenanceGuard><AdminImplementingActChangesPage /></MaintenanceGuard>,
});
