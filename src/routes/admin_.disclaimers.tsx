import { createFileRoute } from "@tanstack/react-router";
import MaintenanceGuard from "@/components/MaintenanceGuard";
import AdminDisclaimersPage from "@/pages/AdminDisclaimersPage";

export const Route = createFileRoute("/admin_/disclaimers")({
  component: () => <MaintenanceGuard><AdminDisclaimersPage /></MaintenanceGuard>,
});
