import { createFileRoute } from "@tanstack/react-router";
import MaintenanceGuard from "@/components/MaintenanceGuard";
import ArticlePage from "@/pages/ArticlePage";

export const Route = createFileRoute("/article_/$id")({
  component: () => <MaintenanceGuard><ArticlePage /></MaintenanceGuard>,
});
