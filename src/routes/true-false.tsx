import { createFileRoute } from "@tanstack/react-router";
import MaintenanceGuard from "@/components/MaintenanceGuard";
import TrueFalseGamePage from "@/pages/TrueFalseGamePage";

export const Route = createFileRoute("/true-false")({
  component: () => <MaintenanceGuard><TrueFalseGamePage /></MaintenanceGuard>,
});
