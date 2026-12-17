import { createFileRoute } from "@tanstack/react-router";
import MaintenanceGuard from "@/components/MaintenanceGuard";
import AdminAIFeedbackPage from "@/pages/AdminAIFeedbackPage";

export const Route = createFileRoute("/admin_/ai-feedback")({
  component: () => <MaintenanceGuard><AdminAIFeedbackPage /></MaintenanceGuard>,
});
