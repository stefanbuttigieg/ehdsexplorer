import { createFileRoute } from "@tanstack/react-router";
import MaintenanceGuard from "@/components/MaintenanceGuard";
import AchievementsPage from "@/pages/AchievementsPage";

export const Route = createFileRoute("/achievements")({
  component: () => <MaintenanceGuard><AchievementsPage /></MaintenanceGuard>,
});
