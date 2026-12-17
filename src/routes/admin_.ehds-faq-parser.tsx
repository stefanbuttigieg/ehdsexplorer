import { createFileRoute } from "@tanstack/react-router";
import MaintenanceGuard from "@/components/MaintenanceGuard";
import AdminEhdsFaqParserPage from "@/pages/AdminEhdsFaqParserPage";

export const Route = createFileRoute("/admin_/ehds-faq-parser")({
  component: () => <MaintenanceGuard><AdminEhdsFaqParserPage /></MaintenanceGuard>,
});
