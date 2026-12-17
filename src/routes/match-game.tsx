import { createFileRoute } from "@tanstack/react-router";
import MaintenanceGuard from "@/components/MaintenanceGuard";
import MatchGamePage from "@/pages/MatchGamePage";

export const Route = createFileRoute("/match-game")({
  component: () => <MaintenanceGuard><MatchGamePage /></MaintenanceGuard>,
});
