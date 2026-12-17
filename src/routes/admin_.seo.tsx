import { createFileRoute } from "@tanstack/react-router";
import MaintenanceGuard from "@/components/MaintenanceGuard";
import AdminSEOPage from "@/pages/AdminSEOPage";

export const Route = createFileRoute("/admin_/seo")({
  component: () => <MaintenanceGuard><AdminSEOPage /></MaintenanceGuard>,
});
