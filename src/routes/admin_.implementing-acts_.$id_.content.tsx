import { createFileRoute } from "@tanstack/react-router";
import MaintenanceGuard from "@/components/MaintenanceGuard";
import AdminImplementingActContentPage from "@/pages/AdminImplementingActContentPage";

export const Route = createFileRoute("/admin_/implementing-acts_/$id_/content")({
  component: () => <MaintenanceGuard><AdminImplementingActContentPage /></MaintenanceGuard>,
});
