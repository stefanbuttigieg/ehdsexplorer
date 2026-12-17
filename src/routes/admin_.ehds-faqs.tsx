import { createFileRoute } from "@tanstack/react-router";
import MaintenanceGuard from "@/components/MaintenanceGuard";
import AdminEhdsFaqsPage from "@/pages/AdminEhdsFaqsPage";

export const Route = createFileRoute("/admin_/ehds-faqs")({
  component: () => <MaintenanceGuard><AdminEhdsFaqsPage /></MaintenanceGuard>,
});
