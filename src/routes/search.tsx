import { createFileRoute } from "@tanstack/react-router";
import MaintenanceGuard from "@/components/MaintenanceGuard";
import SearchPage from "@/pages/SearchPage";

export const Route = createFileRoute("/search")({
  component: () => <MaintenanceGuard><SearchPage /></MaintenanceGuard>,
});
