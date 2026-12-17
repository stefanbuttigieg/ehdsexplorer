import { createFileRoute } from "@tanstack/react-router";
import MaintenanceGuard from "@/components/MaintenanceGuard";
import RecitalsPage from "@/pages/RecitalsPage";

export const Route = createFileRoute("/recitals")({
  component: () => <MaintenanceGuard><RecitalsPage /></MaintenanceGuard>,
});
