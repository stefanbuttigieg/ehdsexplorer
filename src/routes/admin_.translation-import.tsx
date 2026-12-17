import { createFileRoute } from "@tanstack/react-router";
import MaintenanceGuard from "@/components/MaintenanceGuard";
import AdminTranslationImportPage from "@/pages/AdminTranslationImportPage";

export const Route = createFileRoute("/admin_/translation-import")({
  component: () => <MaintenanceGuard><AdminTranslationImportPage /></MaintenanceGuard>,
});
