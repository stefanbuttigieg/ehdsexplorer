import { createFileRoute } from "@tanstack/react-router";
import MaintenanceGuard from "@/components/MaintenanceGuard";
import AdminToolkitQuestionsPage from "@/pages/AdminToolkitQuestionsPage";

export const Route = createFileRoute("/admin_/toolkit-questions")({
  component: () => <MaintenanceGuard><AdminToolkitQuestionsPage /></MaintenanceGuard>,
});
