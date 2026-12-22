import { notFound, redirect } from "next/navigation";
import Link from "next/link";
import { z } from "zod";
import { getVerifiedTenantSession } from "@/core/auth/session";
import { hasPermission } from "@/core/auth/rbac";
import { withTenantContext } from "@/core/db/tenant-context";
import { getActiveTenantBlueprint } from "@/core/sector-engine/config.service";
import { IsbirikLogo } from "@/components/brand/IsbirikLogo";
import { PrintButton } from "@/components/print/PrintButton";

export const dynamic = "force-dynamic";

export default async function PrintWorkOrderPage({
  params,
}: {
  params: Promise<{ id: string }>;
}) {
  const session = await getVerifiedTenantSession();
  if (!session) redirect("/giris");
  if (!hasPermission(session.role, "work_orders:read")) redirect("/app");

  const { id } = await params;
  if (!z.string().uuid().safeParse(id).success) notFound();

  const [wo, activeConfig] = await Promise.all([
    withTenantContext(session.tenantId, async (tx) =>
      tx.workOrder.findFirst({
        where: { id, tenantId: session.tenantId },
        include: {
          customer: true,
          items: true,
          tenant: {
            select: { name: true, phone: true, address: true, iban: true, logoUrl: true },
          },
        },
      })
    ),
    getActiveTenantBlueprint(session.tenantId),
  ]);

  if (!wo) notFound();

  const customData = (wo.customData ?? {}) as Record<string, unknown>;
  const fieldDefs = activeConfig?.blueprint.customFields.work_orders ?? [];

  return (
    <div className="min-h-screen bg-[#FAF9F6] py-8 px-4 print:bg-white print:p-0">
      <div className="max-w-3xl mx-auto mb-4 flex items-center justify-between print:hidden">
        <Link
          href="/app"
          className="text-[13px] text-[#57534E] hover:text-[#141413]"
        >
          ← Panele Dön
        </Link>
        <PrintButton />
      </div>

      <article className="max-w-3xl mx-auto bg-white border hairline rounded-xl p-8 sm:p-10 space-y-8 print:border-0 print:rounded-none print:p-6">
        {/* Document Header */}
        <div className="flex items-start justify-between border-b hairline pb-6">
          <div className="space-y-1">
            {wo.tenant.logoUrl ? (
              /* eslint-disable-next-line @next/next/no-img-element */
              <img
                src={wo.tenant.logoUrl}
                alt={wo.tenant.name}
                className="max-h-14 max-w-44 object-contain"
              />
            ) : (
              <IsbirikLogo variant="light" />
            )}
            <div className="text-[16px] font-semibold text-[#141413] pt-2">
              {wo.tenant.name}
            </div>
            {wo.tenant.phone && (
              <div className="text-[12px] text-[#57534E]">{wo.tenant.phone}</div>
            )}
            {wo.tenant.address && (
              <div className="text-[12px] text-[#57534E]">{wo.tenant.address}</div>
            )}
          </div>
          <div className="text-right space-y-1">
            <div className="text-[11px] font-semibold uppercase tracking-[0.12em] text-[#C2592B]">
              {activeConfig?.blueprint.terminology.workOrder ?? "İş Emri"}
            </div>
            <div className="text-[20px] font-bold font-mono">{wo.orderNo}</div>
            <div className="text-[12px] text-[#78716C]">
              Tarih: {new Date(wo.createdAt).toLocaleDateString("tr-TR")}
            </div>
          </div>
        </div>

        {/* Customer & Order Summary */}
        <div className="grid grid-cols-2 gap-6 text-[13px]">
          <div className="space-y-1">
            <div className="text-[11px] font-semibold uppercase text-[#78716C]">
              Müşteri Bilgileri
            </div>
            <div className="font-semibold text-[#141413]">{wo.customer.name}</div>
            {wo.customer.phone && (
              <div className="text-[#57534E]">{wo.customer.phone}</div>
            )}
            {wo.customer.address && (
              <div className="text-[#57534E]">{wo.customer.address}</div>
            )}
          </div>
          <div className="space-y-1 text-right">
            <div className="text-[11px] font-semibold uppercase text-[#78716C]">
              İş Özeti
            </div>
            <div className="font-semibold text-[#141413]">{wo.title}</div>
            <div className="text-[#57534E]">Aşama: {wo.stageKey}</div>
          </div>
        </div>

        {/* Sector-Specific Technical Fields */}
        {fieldDefs.length > 0 && (
          <div className="space-y-2">
            <div className="text-[11px] font-semibold uppercase tracking-[0.1em] text-[#78716C]">
              Teknik & Sektörel Bilgiler
            </div>
            <div className="grid grid-cols-2 gap-3 border hairline rounded-lg p-4 text-[13px]">
              {fieldDefs.map((f) => (
                <div key={f.key}>
                  <span className="text-[#78716C]">{f.label}: </span>
                  <span className="font-medium text-[#141413]">
                    {customData[f.key] !== undefined && customData[f.key] !== ""
                      ? String(customData[f.key])
                      : "—"}
                  </span>
                </div>
              ))}
            </div>
          </div>
        )}

        {/* Items Table */}
        {wo.items.length > 0 && (
          <table className="w-full text-[13px] border-collapse">
            <thead>
              <tr className="border-b hairline text-left text-[11px] uppercase text-[#78716C]">
                <th className="py-2">Kalem / Malzeme</th>
                <th className="py-2 text-right">Miktar</th>
                <th className="py-2 text-right">Birim Maliyet</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-[#E5E2DC]">
              {wo.items.map((item) => (
                <tr key={item.id}>
                  <td className="py-2.5 font-medium">{item.name}</td>
                  <td className="py-2.5 text-right tabular">
                    {Number(item.quantity)}
                  </td>
                  <td className="py-2.5 text-right tabular">
                    ₺{Number(item.unitCost).toLocaleString("tr-TR")}
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        )}

        {/* Total & Payment IBAN */}
        <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-4 pt-4 border-t hairline">
          <div className="text-[12px] text-[#57534E] space-y-0.5">
            {wo.tenant.iban && (
              <>
                <div className="text-[10px] font-semibold uppercase tracking-wider text-[#78716C]">
                  Havale / EFT IBAN
                </div>
                <div className="font-mono font-medium text-[#141413]">
                  {wo.tenant.iban}
                </div>
              </>
            )}
          </div>
          <div className="w-64 flex items-center justify-between text-[15px]">
            <span className="text-[#57534E]">Toplam Tutar</span>
            <span className="font-bold tabular text-[18px] text-[#0F3D2E]">
              ₺{Number(wo.totalAmount).toLocaleString("tr-TR")}
            </span>
          </div>
        </div>
      </article>
    </div>
  );
}
