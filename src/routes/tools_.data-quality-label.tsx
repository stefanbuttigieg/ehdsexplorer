import { createFileRoute } from "@tanstack/react-router";
import MaintenanceGuard from "@/components/MaintenanceGuard";
import DqulLabelPage from "@/pages/DqulLabelPage";

export const Route = createFileRoute("/tools_/data-quality-label")({
  component: () => <MaintenanceGuard><DqulLabelPage /></MaintenanceGuard>,
});
