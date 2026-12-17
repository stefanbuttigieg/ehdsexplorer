import { createFileRoute } from "@tanstack/react-router";
import MaintenanceGuard from "@/components/MaintenanceGuard";
import VerifySubscriptionPage from "@/pages/VerifySubscriptionPage";

export const Route = createFileRoute("/verify-subscription")({
  component: () => <MaintenanceGuard><VerifySubscriptionPage /></MaintenanceGuard>,
});
