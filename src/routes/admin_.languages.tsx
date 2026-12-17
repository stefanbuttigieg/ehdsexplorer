import { createFileRoute } from "@tanstack/react-router";
import MaintenanceGuard from "@/components/MaintenanceGuard";
import AdminLanguagesPage from "@/pages/AdminLanguagesPage";

export const Route = createFileRoute("/admin_/languages")({
  component: () => <MaintenanceGuard><AdminLanguagesPage /></MaintenanceGuard>,
});
