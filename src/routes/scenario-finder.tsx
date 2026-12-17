import { createFileRoute } from "@tanstack/react-router";
import MaintenanceGuard from "@/components/MaintenanceGuard";
import ScenarioFinderPage from "@/pages/ScenarioFinderPage";

export const Route = createFileRoute("/scenario-finder")({
  component: () => <MaintenanceGuard><ScenarioFinderPage /></MaintenanceGuard>,
});
