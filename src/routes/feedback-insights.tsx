import { createFileRoute } from "@tanstack/react-router";
import MaintenanceGuard from "@/components/MaintenanceGuard";
import FeedbackInsightsPage from "@/pages/FeedbackInsightsPage";

export const Route = createFileRoute("/feedback-insights")({
  component: () => <MaintenanceGuard><FeedbackInsightsPage /></MaintenanceGuard>,
});
