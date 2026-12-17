import { createFileRoute } from "@tanstack/react-router";
import MaintenanceGuard from "@/components/MaintenanceGuard";
import ManageSubscriptionPage from "@/pages/ManageSubscriptionPage";

export const Route = createFileRoute("/manage-subscription")({
  component: () => <MaintenanceGuard><ManageSubscriptionPage /></MaintenanceGuard>,
});
