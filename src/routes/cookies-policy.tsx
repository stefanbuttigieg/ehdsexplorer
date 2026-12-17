import { createFileRoute } from "@tanstack/react-router";
import MaintenanceGuard from "@/components/MaintenanceGuard";
import CookiesPolicyPage from "@/pages/CookiesPolicyPage";

export const Route = createFileRoute("/cookies-policy")({
  component: () => <MaintenanceGuard><CookiesPolicyPage /></MaintenanceGuard>,
});
