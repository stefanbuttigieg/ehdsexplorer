import { createFileRoute } from "@tanstack/react-router";
import MaintenanceGuard from "@/components/MaintenanceGuard";
import AdminRecitalsPage from "@/pages/AdminRecitalsPage";

export const Route = createFileRoute("/admin_/recitals")({
  component: () => <MaintenanceGuard><AdminRecitalsPage /></MaintenanceGuard>,
});
