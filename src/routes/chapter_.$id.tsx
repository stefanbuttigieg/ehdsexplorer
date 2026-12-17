import { createFileRoute } from "@tanstack/react-router";
import MaintenanceGuard from "@/components/MaintenanceGuard";
import ChapterPage from "@/pages/ChapterPage";

export const Route = createFileRoute("/chapter_/$id")({
  component: () => <MaintenanceGuard><ChapterPage /></MaintenanceGuard>,
});
