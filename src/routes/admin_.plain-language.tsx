import { createFileRoute } from "@tanstack/react-router";
import MaintenanceGuard from "@/components/MaintenanceGuard";
import AdminPlainLanguagePage from "@/pages/AdminPlainLanguagePage";

export const Route = createFileRoute("/admin_/plain-language")({
  component: () => <MaintenanceGuard><AdminPlainLanguagePage /></MaintenanceGuard>,
});
