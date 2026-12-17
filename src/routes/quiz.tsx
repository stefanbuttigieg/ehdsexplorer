import { createFileRoute } from "@tanstack/react-router";
import MaintenanceGuard from "@/components/MaintenanceGuard";
import QuizGamePage from "@/pages/QuizGamePage";

export const Route = createFileRoute("/quiz")({
  component: () => <MaintenanceGuard><QuizGamePage /></MaintenanceGuard>,
});
