import { createFileRoute } from "@tanstack/react-router";
import MaintenanceGuard from "@/components/MaintenanceGuard";
import FAQsPage from "@/pages/FAQsPage";

export const Route = createFileRoute("/faqs")({
  component: () => <MaintenanceGuard><FAQsPage /></MaintenanceGuard>,
});
