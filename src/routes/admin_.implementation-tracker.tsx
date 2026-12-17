import { createFileRoute } from "@tanstack/react-router";
import MaintenanceGuard from "@/components/MaintenanceGuard";
import AdminImplementationTrackerPage from "@/pages/AdminImplementationTrackerPage";

export const Route = createFileRoute("/admin_/implementation-tracker")({
  component: () => <MaintenanceGuard><AdminImplementationTrackerPage /></MaintenanceGuard>,
});
