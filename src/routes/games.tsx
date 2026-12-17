import { createFileRoute } from "@tanstack/react-router";
import MaintenanceGuard from "@/components/MaintenanceGuard";
import GamesPage from "@/pages/GamesPage";

export const Route = createFileRoute("/games")({
  component: () => <MaintenanceGuard><GamesPage /></MaintenanceGuard>,
});
