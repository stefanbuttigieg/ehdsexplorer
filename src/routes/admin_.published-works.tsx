import { createFileRoute } from "@tanstack/react-router";
import MaintenanceGuard from "@/components/MaintenanceGuard";
import AdminPublishedWorksPage from "@/pages/AdminPublishedWorksPage";

export const Route = createFileRoute("/admin_/published-works")({
  component: () => <MaintenanceGuard><AdminPublishedWorksPage /></MaintenanceGuard>,
});
