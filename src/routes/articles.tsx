import { createFileRoute } from "@tanstack/react-router";
import MaintenanceGuard from "@/components/MaintenanceGuard";
import ArticlesPage from "@/pages/ArticlesPage";

export const Route = createFileRoute("/articles")({
  component: () => <MaintenanceGuard><ArticlesPage /></MaintenanceGuard>,
});
