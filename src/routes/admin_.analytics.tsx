import { createFileRoute } from "@tanstack/react-router";
import MaintenanceGuard from "@/components/MaintenanceGuard";
import AdminAnalyticsPage from "@/pages/AdminAnalyticsPage";

export const Route = createFileRoute("/admin_/analytics")({
  component: () => <MaintenanceGuard><AdminAnalyticsPage /></MaintenanceGuard>,
});
