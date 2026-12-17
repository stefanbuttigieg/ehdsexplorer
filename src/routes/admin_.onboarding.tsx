import { createFileRoute } from "@tanstack/react-router";
import MaintenanceGuard from "@/components/MaintenanceGuard";
import AdminOnboardingPage from "@/pages/AdminOnboardingPage";

export const Route = createFileRoute("/admin_/onboarding")({
  component: () => <MaintenanceGuard><AdminOnboardingPage /></MaintenanceGuard>,
});
