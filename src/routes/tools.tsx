import { createFileRoute } from "@tanstack/react-router";
import MaintenanceGuard from "@/components/MaintenanceGuard";
import ToolsHubPage from "@/pages/ToolsHubPage";

export const Route = createFileRoute("/tools")({
  component: () => <MaintenanceGuard><ToolsHubPage /></MaintenanceGuard>,
});
