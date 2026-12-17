import { createFileRoute } from "@tanstack/react-router";
import MaintenanceGuard from "@/components/MaintenanceGuard";
import AdminSubscriptionsPage from "@/pages/AdminSubscriptionsPage";

export const Route = createFileRoute("/admin_/subscriptions")({
  component: () => <MaintenanceGuard><AdminSubscriptionsPage /></MaintenanceGuard>,
});
