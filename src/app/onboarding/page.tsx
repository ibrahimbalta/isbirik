import Link from "next/link";
import { getVerifiedTenantSession } from "@/core/auth/session";
import { getPilotTemplates } from "@/core/sector-engine/templates";
import { IsbirikLogo } from "@/components/brand/IsbirikLogo";
import { OnboardingWizard } from "@/components/onboarding/OnboardingWizard";

export const dynamic = "force-dynamic";

export default async function OnboardingPage() {
  const session = await getVerifiedTenantSession();
  const templates = getPilotTemplates();

  return (
    <div className="min-h-screen bg-[#FAF9F6] text-[#141413]">
      <header className="border-b hairline bg-white">
        <div className="max-w-5xl mx-auto px-5 sm:px-8 h-16 flex items-center justify-between">
          <Link href="/">
            <IsbirikLogo variant="light" />
          </Link>
          <div className="text-[12px] text-[#78716C]">
            {session ? `${session.tenantName} · Kurulum Sihirbazı` : "Sektör Kurulum Önizlemesi"}
          </div>
        </div>
      </header>

      <main className="max-w-5xl mx-auto px-5 sm:px-8 py-10">
        <OnboardingWizard
          templates={templates}
          companyName={session?.tenantName}
          isAuthenticated={Boolean(session)}
        />
      </main>
    </div>
  );
}
