import { createFileRoute } from "@tanstack/react-router";
import MaintenanceGuard from "@/components/MaintenanceGuard";
import CountryManagerDashboard from "@/pages/CountryManagerDashboard";

export const Route = createFileRoute("/my-countries")({
  component: () => <MaintenanceGuard><CountryManagerDashboard /></MaintenanceGuard>,
});
