import { createFileRoute } from "@tanstack/react-router";
import MaintenanceGuard from "@/components/MaintenanceGuard";
import DefinitionsPage from "@/pages/DefinitionsPage";

export const Route = createFileRoute("/definitions")({
  component: () => <MaintenanceGuard><DefinitionsPage /></MaintenanceGuard>,
});
