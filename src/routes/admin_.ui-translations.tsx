import { createFileRoute } from "@tanstack/react-router";
import MaintenanceGuard from "@/components/MaintenanceGuard";
import AdminUITranslationsPage from "@/pages/AdminUITranslationsPage";

export const Route = createFileRoute("/admin_/ui-translations")({
  component: () => <MaintenanceGuard><AdminUITranslationsPage /></MaintenanceGuard>,
});
