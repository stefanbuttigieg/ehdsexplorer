import { createFileRoute } from "@tanstack/react-router";
import MaintenanceGuard from "@/components/MaintenanceGuard";
import AdminETranslationPage from "@/pages/AdminETranslationPage";

export const Route = createFileRoute("/admin_/etranslation")({
  component: () => <MaintenanceGuard><AdminETranslationPage /></MaintenanceGuard>,
});
