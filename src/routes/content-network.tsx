import { createFileRoute } from "@tanstack/react-router";
import MaintenanceGuard from "@/components/MaintenanceGuard";
import ContentNetworkPage from "@/pages/ContentNetworkPage";

export const Route = createFileRoute("/content-network")({
  component: () => <MaintenanceGuard><ContentNetworkPage /></MaintenanceGuard>,
});
