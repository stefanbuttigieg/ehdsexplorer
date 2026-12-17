import { createFileRoute } from "@tanstack/react-router";
import MaintenanceGuard from "@/components/MaintenanceGuard";
import HealthAuthoritiesPage from "@/pages/HealthAuthoritiesPage";

export const Route = createFileRoute("/health-authorities")({
  component: () => <MaintenanceGuard><HealthAuthoritiesPage /></MaintenanceGuard>,
});
