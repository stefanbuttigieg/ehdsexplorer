import { createFileRoute } from "@tanstack/react-router";
import MaintenanceGuard from "@/components/MaintenanceGuard";
import AdminHelpCenterFaqPage from "@/pages/AdminHelpCenterFaqPage";

export const Route = createFileRoute("/admin_/help-center-faqs")({
  component: () => <MaintenanceGuard><AdminHelpCenterFaqPage /></MaintenanceGuard>,
});
