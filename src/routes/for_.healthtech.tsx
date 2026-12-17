import { createFileRoute } from "@tanstack/react-router";
import MaintenanceGuard from "@/components/MaintenanceGuard";
import ForHealthTechPage from "@/pages/ForHealthTechPage";

export const Route = createFileRoute("/for_/healthtech")({
  component: () => <MaintenanceGuard><ForHealthTechPage /></MaintenanceGuard>,
});
