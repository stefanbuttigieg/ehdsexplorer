import { createFileRoute } from "@tanstack/react-router";
import MaintenanceGuard from "@/components/MaintenanceGuard";
import JourneyPage from "@/pages/JourneyPage";

export const Route = createFileRoute("/journey")({
  component: () => <MaintenanceGuard><JourneyPage /></MaintenanceGuard>,
});
