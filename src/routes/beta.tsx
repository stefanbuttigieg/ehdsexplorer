import { createFileRoute } from "@tanstack/react-router";
import MaintenanceGuard from "@/components/MaintenanceGuard";
import Index from "@/pages/Index";
import { BetaSearch } from "@/components/beta/BetaSearch";
import { useBetaExperience } from "@/contexts/BetaExperienceContext";

function PublicHome() {
  const { active } = useBetaExperience();
  return active ? <BetaSearch /> : <Index />;
}

export const Route = createFileRoute("/beta")({
  component: () => <MaintenanceGuard><PublicHome /></MaintenanceGuard>,
});
