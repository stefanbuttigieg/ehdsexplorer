import { createFileRoute } from "@tanstack/react-router";
import MaintenanceGuard from "@/components/MaintenanceGuard";
import WhoAmIGamePage from "@/pages/WhoAmIGamePage";

export const Route = createFileRoute("/who-am-i")({
  component: () => <MaintenanceGuard><WhoAmIGamePage /></MaintenanceGuard>,
});
