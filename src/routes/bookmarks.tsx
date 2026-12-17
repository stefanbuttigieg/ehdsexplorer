import { createFileRoute } from "@tanstack/react-router";
import MaintenanceGuard from "@/components/MaintenanceGuard";
import BookmarksPage from "@/pages/BookmarksPage";

export const Route = createFileRoute("/bookmarks")({
  component: () => <MaintenanceGuard><BookmarksPage /></MaintenanceGuard>,
});
