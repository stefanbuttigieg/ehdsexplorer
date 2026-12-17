import { createFileRoute } from "@tanstack/react-router";
import MaintenanceGuard from "@/components/MaintenanceGuard";
import AdminTranslationsPage from "@/pages/AdminTranslationsPage";

export const Route = createFileRoute("/admin_/translations")({
  component: () => <MaintenanceGuard><AdminTranslationsPage /></MaintenanceGuard>,
});
