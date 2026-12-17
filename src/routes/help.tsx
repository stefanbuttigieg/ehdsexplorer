import { createFileRoute } from "@tanstack/react-router";
import MaintenanceGuard from "@/components/MaintenanceGuard";
import HelpCenterPage from "@/pages/HelpCenterPage";

export const Route = createFileRoute("/help")({
  component: () => <MaintenanceGuard><HelpCenterPage /></MaintenanceGuard>,
});
