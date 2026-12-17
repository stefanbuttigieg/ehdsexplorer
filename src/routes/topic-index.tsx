import { createFileRoute } from "@tanstack/react-router";
import MaintenanceGuard from "@/components/MaintenanceGuard";
import TopicIndexPage from "@/pages/TopicIndexPage";

export const Route = createFileRoute("/topic-index")({
  component: () => <MaintenanceGuard><TopicIndexPage /></MaintenanceGuard>,
});
