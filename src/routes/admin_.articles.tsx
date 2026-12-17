import { createFileRoute } from "@tanstack/react-router";
import MaintenanceGuard from "@/components/MaintenanceGuard";
import AdminArticlesPage from "@/pages/AdminArticlesPage";

export const Route = createFileRoute("/admin_/articles")({
  component: () => <MaintenanceGuard><AdminArticlesPage /></MaintenanceGuard>,
});
