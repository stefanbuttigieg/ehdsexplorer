import { createFileRoute } from "@tanstack/react-router";
import MaintenanceGuard from "@/components/MaintenanceGuard";
import AdminFeatureFlagsPage from "@/pages/AdminFeatureFlagsPage";

export const Route = createFileRoute("/admin_/feature-flags")({
  component: () => <MaintenanceGuard><AdminFeatureFlagsPage /></MaintenanceGuard>,
});
