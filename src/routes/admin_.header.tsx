import { createFileRoute } from "@tanstack/react-router";
import MaintenanceGuard from "@/components/MaintenanceGuard";
import AdminHeaderPage from "@/pages/AdminHeaderPage";

export const Route = createFileRoute("/admin_/header")({
  component: () => <MaintenanceGuard><AdminHeaderPage /></MaintenanceGuard>,
});
