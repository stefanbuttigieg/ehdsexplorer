import { createFileRoute } from "@tanstack/react-router";
import MaintenanceGuard from "@/components/MaintenanceGuard";
import AccessibilityStatementPage from "@/pages/AccessibilityStatementPage";

export const Route = createFileRoute("/accessibility")({
  component: () => <MaintenanceGuard><AccessibilityStatementPage /></MaintenanceGuard>,
});
