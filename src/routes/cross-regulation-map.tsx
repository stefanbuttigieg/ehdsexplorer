import { createFileRoute } from "@tanstack/react-router";
import MaintenanceGuard from "@/components/MaintenanceGuard";
import CrossRegulationMapPage from "@/pages/CrossRegulationMapPage";

export const Route = createFileRoute("/cross-regulation-map")({
  component: () => <MaintenanceGuard><CrossRegulationMapPage /></MaintenanceGuard>,
});
