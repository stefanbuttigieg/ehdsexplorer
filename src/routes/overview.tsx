import { createFileRoute } from "@tanstack/react-router";
import MaintenanceGuard from "@/components/MaintenanceGuard";
import OverviewPage from "@/pages/OverviewPage";

export const Route = createFileRoute("/overview")({
  component: () => <MaintenanceGuard><OverviewPage /></MaintenanceGuard>,
});
