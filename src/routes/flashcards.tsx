import { createFileRoute } from "@tanstack/react-router";
import MaintenanceGuard from "@/components/MaintenanceGuard";
import FlashcardGamePage from "@/pages/FlashcardGamePage";

export const Route = createFileRoute("/flashcards")({
  component: () => <MaintenanceGuard><FlashcardGamePage /></MaintenanceGuard>,
});
