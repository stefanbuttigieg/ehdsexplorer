import { createFileRoute } from "@tanstack/react-router";
import MaintenanceGuard from "@/components/MaintenanceGuard";
import AdminOverviewPage from "@/pages/AdminOverviewPage";

export const Route = createFileRoute("/admin_/overview")({
  component: () => <MaintenanceGuard><AdminOverviewPage /></MaintenanceGuard>,
});
