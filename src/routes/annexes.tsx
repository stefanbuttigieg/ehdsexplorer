import { createFileRoute } from "@tanstack/react-router";
import MaintenanceGuard from "@/components/MaintenanceGuard";
import AnnexesPage from "@/pages/AnnexesPage";

export const Route = createFileRoute("/annexes")({
  component: () => <MaintenanceGuard><AnnexesPage /></MaintenanceGuard>,
});
