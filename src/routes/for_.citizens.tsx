import { createFileRoute } from "@tanstack/react-router";
import MaintenanceGuard from "@/components/MaintenanceGuard";
import ForCitizensPage from "@/pages/ForCitizensPage";

export const Route = createFileRoute("/for_/citizens")({
  component: () => <MaintenanceGuard><ForCitizensPage /></MaintenanceGuard>,
});
