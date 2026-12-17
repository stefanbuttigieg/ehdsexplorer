import { createFileRoute } from "@tanstack/react-router";
import MaintenanceGuard from "@/components/MaintenanceGuard";
import ImplementingActDetail from "@/pages/ImplementingActDetail";

export const Route = createFileRoute("/implementing-acts_/$id")({
  component: () => <MaintenanceGuard><ImplementingActDetail /></MaintenanceGuard>,
});
