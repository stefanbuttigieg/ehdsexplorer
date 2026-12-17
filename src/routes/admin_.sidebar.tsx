import { createFileRoute } from "@tanstack/react-router";
import MaintenanceGuard from "@/components/MaintenanceGuard";
import AdminSidebarPage from "@/pages/AdminSidebarPage";

export const Route = createFileRoute("/admin_/sidebar")({
  component: () => <MaintenanceGuard><AdminSidebarPage /></MaintenanceGuard>,
});
