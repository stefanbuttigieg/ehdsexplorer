import { createFileRoute } from "@tanstack/react-router";
import MaintenanceGuard from "@/components/MaintenanceGuard";
import LeaderboardPage from "@/pages/LeaderboardPage";

export const Route = createFileRoute("/leaderboard")({
  component: () => <MaintenanceGuard><LeaderboardPage /></MaintenanceGuard>,
});
