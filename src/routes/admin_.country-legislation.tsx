import { createFileRoute } from "@tanstack/react-router";
import MaintenanceGuard from "@/components/MaintenanceGuard";
import AdminCountryLegislationPage from "@/pages/AdminCountryLegislationPage";

export const Route = createFileRoute("/admin_/country-legislation")({
  component: () => <MaintenanceGuard><AdminCountryLegislationPage /></MaintenanceGuard>,
});
