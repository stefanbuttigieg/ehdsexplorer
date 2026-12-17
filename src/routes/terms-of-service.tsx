import { createFileRoute } from "@tanstack/react-router";
import MaintenanceGuard from "@/components/MaintenanceGuard";
import TermsOfServicePage from "@/pages/TermsOfServicePage";

export const Route = createFileRoute("/terms-of-service")({
  component: () => <MaintenanceGuard><TermsOfServicePage /></MaintenanceGuard>,
});
