import { createFileRoute } from "@tanstack/react-router";
import MaintenanceGuard from "@/components/MaintenanceGuard";
import StudyFlashcardsPage from "@/pages/StudyFlashcardsPage";

export const Route = createFileRoute("/study_/flashcards")({
  component: () => <MaintenanceGuard><StudyFlashcardsPage /></MaintenanceGuard>,
});
