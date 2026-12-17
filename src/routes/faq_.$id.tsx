import { createFileRoute } from "@tanstack/react-router";
import MaintenanceGuard from "@/components/MaintenanceGuard";
import FaqDetailPage from "@/pages/FaqDetailPage";

export const Route = createFileRoute("/faq_/$id")({
  component: () => <MaintenanceGuard><FaqDetailPage /></MaintenanceGuard>,
});
