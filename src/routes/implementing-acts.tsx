import { createFileRoute } from "@tanstack/react-router";
import MaintenanceGuard from "@/components/MaintenanceGuard";
import ImplementingActsPage from "@/pages/ImplementingActsPage";

export const Route = createFileRoute("/implementing-acts")({
  component: () => <MaintenanceGuard><ImplementingActsPage /></MaintenanceGuard>,
});
