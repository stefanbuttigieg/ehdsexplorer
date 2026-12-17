import { createFileRoute } from "@tanstack/react-router";
import MaintenanceGuard from "@/components/MaintenanceGuard";
import AdminQAPage from "@/pages/AdminQAPage";

export const Route = createFileRoute("/admin_/qa")({
  component: () => <MaintenanceGuard><AdminQAPage /></MaintenanceGuard>,
});
