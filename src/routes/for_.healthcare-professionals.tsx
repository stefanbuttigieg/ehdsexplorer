import { createFileRoute } from "@tanstack/react-router";
import MaintenanceGuard from "@/components/MaintenanceGuard";
import ForHealthcareProPage from "@/pages/ForHealthcareProPage";

export const Route = createFileRoute("/for_/healthcare-professionals")({
  component: () => <MaintenanceGuard><ForHealthcareProPage /></MaintenanceGuard>,
});
