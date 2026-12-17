import { createFileRoute } from "@tanstack/react-router";
import MaintenanceGuard from "@/components/MaintenanceGuard";
import RecitalPage from "@/pages/RecitalPage";

export const Route = createFileRoute("/recital_/$id")({
  component: () => <MaintenanceGuard><RecitalPage /></MaintenanceGuard>,
});
