import { createFileRoute } from "@tanstack/react-router";
import MaintenanceGuard from "@/components/MaintenanceGuard";
import AdminComicPanelsPage from "@/pages/AdminComicPanelsPage";

export const Route = createFileRoute("/admin_/comic-panels")({
  component: () => <MaintenanceGuard><AdminComicPanelsPage /></MaintenanceGuard>,
});
