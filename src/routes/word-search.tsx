import { createFileRoute } from "@tanstack/react-router";
import MaintenanceGuard from "@/components/MaintenanceGuard";
import WordSearchGamePage from "@/pages/WordSearchGamePage";

export const Route = createFileRoute("/word-search")({
  component: () => <MaintenanceGuard><WordSearchGamePage /></MaintenanceGuard>,
});
