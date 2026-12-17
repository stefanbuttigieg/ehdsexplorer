import { createFileRoute } from "@tanstack/react-router";
import MaintenanceGuard from "@/components/MaintenanceGuard";
import NewsDetailPage from "@/pages/NewsDetailPage";

export const Route = createFileRoute("/news_/$id")({
  component: () => <MaintenanceGuard><NewsDetailPage /></MaintenanceGuard>,
});
