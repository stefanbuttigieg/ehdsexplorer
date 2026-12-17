import { createFileRoute } from "@tanstack/react-router";
import MaintenanceGuard from "@/components/MaintenanceGuard";
import NotesPage from "@/pages/NotesPage";

export const Route = createFileRoute("/notes")({
  component: () => <MaintenanceGuard><NotesPage /></MaintenanceGuard>,
});
