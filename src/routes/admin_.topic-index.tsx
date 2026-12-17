import { createFileRoute } from "@tanstack/react-router";
import MaintenanceGuard from "@/components/MaintenanceGuard";
import AdminTopicIndexPage from "@/pages/AdminTopicIndexPage";

export const Route = createFileRoute("/admin_/topic-index")({
  component: () => <MaintenanceGuard><AdminTopicIndexPage /></MaintenanceGuard>,
});
