import { createFileRoute } from "@tanstack/react-router";
import MaintenanceGuard from "@/components/MaintenanceGuard";
import AdminFootnotesPage from "@/pages/AdminFootnotesPage";

export const Route = createFileRoute("/admin_/footnotes")({
  component: () => <MaintenanceGuard><AdminFootnotesPage /></MaintenanceGuard>,
});
