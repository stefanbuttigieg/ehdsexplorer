import { createFileRoute } from "@tanstack/react-router";
import MaintenanceGuard from "@/components/MaintenanceGuard";
import ComparePage from "@/pages/ComparePage";

export const Route = createFileRoute("/compare")({
  component: () => <MaintenanceGuard><ComparePage /></MaintenanceGuard>,
});
