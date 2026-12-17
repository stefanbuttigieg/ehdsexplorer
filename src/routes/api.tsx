import { createFileRoute } from "@tanstack/react-router";
import MaintenanceGuard from "@/components/MaintenanceGuard";
import ApiDocsPage from "@/pages/ApiDocsPage";

export const Route = createFileRoute("/api")({
  component: () => <MaintenanceGuard><ApiDocsPage /></MaintenanceGuard>,
});
