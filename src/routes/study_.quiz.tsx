import { createFileRoute } from "@tanstack/react-router";
import MaintenanceGuard from "@/components/MaintenanceGuard";
import StudyQuizPage from "@/pages/StudyQuizPage";

export const Route = createFileRoute("/study_/quiz")({
  component: () => <MaintenanceGuard><StudyQuizPage /></MaintenanceGuard>,
});
