import { createFileRoute } from "@tanstack/react-router";
import MaintenanceGuard from "@/components/MaintenanceGuard";
import KidsCornerPage from "@/pages/KidsCornerPage";

export const Route = createFileRoute("/kids")({
  component: () => <MaintenanceGuard><KidsCornerPage /></MaintenanceGuard>,
});
