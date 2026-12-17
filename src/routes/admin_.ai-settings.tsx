import { createFileRoute } from "@tanstack/react-router";
import MaintenanceGuard from "@/components/MaintenanceGuard";
import AdminAISettingsPage from "@/pages/AdminAISettingsPage";

export const Route = createFileRoute("/admin_/ai-settings")({
  component: () => <MaintenanceGuard><AdminAISettingsPage /></MaintenanceGuard>,
});
