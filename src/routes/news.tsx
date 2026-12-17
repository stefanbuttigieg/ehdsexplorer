import { createFileRoute } from "@tanstack/react-router";
import MaintenanceGuard from "@/components/MaintenanceGuard";
import NewsPage from "@/pages/NewsPage";

export const Route = createFileRoute("/news")({
  component: () => <MaintenanceGuard><NewsPage /></MaintenanceGuard>,
});
