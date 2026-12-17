import { createFileRoute } from "@tanstack/react-router";
import MaintenanceGuard from "@/components/MaintenanceGuard";
import AnnexDetailPage from "@/pages/AnnexDetailPage";

export const Route = createFileRoute("/annex_/$id")({
  component: () => <MaintenanceGuard><AnnexDetailPage /></MaintenanceGuard>,
});
