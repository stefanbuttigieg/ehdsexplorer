import { createFileRoute } from "@tanstack/react-router";
import MaintenanceGuard from "@/components/MaintenanceGuard";
import AdminNewsPage from "@/pages/AdminNewsPage";

export const Route = createFileRoute("/admin_/news")({
  component: () => <MaintenanceGuard><AdminNewsPage /></MaintenanceGuard>,
});
