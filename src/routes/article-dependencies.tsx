import { createFileRoute } from "@tanstack/react-router";
import MaintenanceGuard from "@/components/MaintenanceGuard";
import ArticleDependencyGraphPage from "@/pages/ArticleDependencyGraphPage";

export const Route = createFileRoute("/article-dependencies")({
  component: () => <MaintenanceGuard><ArticleDependencyGraphPage /></MaintenanceGuard>,
});
