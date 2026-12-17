import { createFileRoute } from "@tanstack/react-router";
import MaintenanceGuard from "@/components/MaintenanceGuard";
import AdminLandingPagesPage from "@/pages/AdminLandingPagesPage";

export const Route = createFileRoute("/admin_/landing-pages")({
  component: () => <MaintenanceGuard><AdminLandingPagesPage /></MaintenanceGuard>,
});
