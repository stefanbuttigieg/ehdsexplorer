import { createFileRoute } from "@tanstack/react-router";
import MaintenanceGuard from "@/components/MaintenanceGuard";
import AdminChaptersPage from "@/pages/AdminChaptersPage";

export const Route = createFileRoute("/admin_/chapters")({
  component: () => <MaintenanceGuard><AdminChaptersPage /></MaintenanceGuard>,
});
