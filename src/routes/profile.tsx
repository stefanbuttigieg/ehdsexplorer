import { createFileRoute } from "@tanstack/react-router";
import MaintenanceGuard from "@/components/MaintenanceGuard";
import ProfilePage from "@/pages/ProfilePage";

export const Route = createFileRoute("/profile")({
  component: () => <MaintenanceGuard><ProfilePage /></MaintenanceGuard>,
});
