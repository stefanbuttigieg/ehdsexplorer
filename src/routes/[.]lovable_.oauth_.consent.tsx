import { createFileRoute } from "@tanstack/react-router";
import MaintenanceGuard from "@/components/MaintenanceGuard";
import OAuthConsent from "@/pages/OAuthConsent";

export const Route = createFileRoute("/.lovable_/oauth_/consent")({
  component: () => <MaintenanceGuard><OAuthConsent /></MaintenanceGuard>,
});
