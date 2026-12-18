import Link from "next/link";
import { getVerifiedTenantSession } from "@/core/auth/session";
import { getActiveTenantBlueprint } from "@/core/sector-engine/config.service";
import { getPilotTemplates } from "@/core/sector-engine/templates";
import { IsbirikLogo } from "@/components/brand/IsbirikLogo";
import { OnboardingWizard } from "@/components/onboarding/OnboardingWizard";

export const dynamic = "force-dynamic";

export default async function OnboardingPage() {
  const session = await getVerifiedTenantSession();
  const templates = getPilotTemplates();
  const activeConfig = session
    ? await getActiveTenantBlueprint(session.tenantId)
    : null;

  return (
    <div className="min-h-screen bg-[#FAF9F6] text-[#141413]">
      <header className="border-b hairline bg-white">
        <div className="max-w-5xl mx-auto px-5 sm:px-8 h-16 flex items-center justify-between gap-4">
          <Link href={activeConfig ? "/app" : "/"}>
            <IsbirikLogo variant="light" />
          </Link>
          <div className="flex items-center gap-3 text-[12px] text-[#78716C]">
            <span className="hidden sm:inline">
              {session
                ? `${session.tenantName} · Panel Özelleştirme`
                : "Sektör Kurulum Önizlemesi"}
            </span>
            {activeConfig && (
              <Link
                href="/app"
                className="px-3 py-1.5 rounded-md border hairline bg-[#FAF9F6] hover:bg-[#EFECE6] text-[#141413] font-medium"
              >
                ← Panele Dön
              </Link>
            )}
          </div>
        </div>
      </header>

      <main className="max-w-5xl mx-auto px-5 sm:px-8 py-10">
        <OnboardingWizard
          templates={templates}
          companyName={session?.tenantName}
          isAuthenticated={Boolean(session)}
          initialBlueprint={activeConfig?.blueprint ?? null}
        />
      </main>
    </div>
  );
}
