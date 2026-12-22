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

const QUOTE_STATUS_LABELS: Record<string, string> = {
  DRAFT: "Taslak",
  SENT: "Gönderildi",
  APPROVED: "Onaylandı",
  REJECTED: "Reddedildi",
};

export default async function PrintQuotePage({
  params,
}: {
  params: Promise<{ id: string }>;
}) {
  const session = await getVerifiedTenantSession();
  if (!session) redirect("/giris");
  if (!hasPermission(session.role, "quotes:read")) redirect("/app");

  const { id } = await params;
  if (!z.string().uuid().safeParse(id).success) notFound();

  const [quote, activeConfig] = await Promise.all([
    withTenantContext(session.tenantId, async (tx) =>
      tx.quote.findFirst({
        where: { id, tenantId: session.tenantId },
        include: {
          customer: true,
          lines: true,
          tenant: {
            select: {
              name: true,
              phone: true,
              address: true,
              iban: true,
              logoUrl: true,
            },
          },
        },
      })
    ),
    getActiveTenantBlueprint(session.tenantId),
  ]);

  if (!quote) notFound();

  const customData = (quote.customData ?? {}) as {
    vatRate?: number;
    vatAmount?: number;
  };
  const subtotal = Number(quote.subtotal);
  const discount = Number(quote.discount);
  const vatRate = typeof customData.vatRate === "number" ? customData.vatRate : 0;
  const vatAmount =
    typeof customData.vatAmount === "number"
      ? customData.vatAmount
      : Math.max(0, Number(quote.total) - Math.max(0, subtotal - discount));
  const total = Number(quote.total);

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
            {quote.tenant.logoUrl ? (
              /* eslint-disable-next-line @next/next/no-img-element */
              <img
                src={quote.tenant.logoUrl}
                alt={quote.tenant.name}
                className="max-h-14 max-w-44 object-contain"
              />
            ) : (
              <IsbirikLogo variant="light" />
            )}
            <div className="text-[16px] font-semibold text-[#141413] pt-2">
              {quote.tenant.name}
            </div>
            {quote.tenant.phone && (
              <div className="text-[12px] text-[#57534E]">{quote.tenant.phone}</div>
            )}
            {quote.tenant.address && (
              <div className="text-[12px] text-[#57534E]">{quote.tenant.address}</div>
            )}
          </div>
          <div className="text-right space-y-1">
            <div className="text-[11px] font-semibold uppercase tracking-[0.12em] text-[#C2592B]">
              {activeConfig?.blueprint.terminology.quote ?? "Fiyat Teklifi"}
            </div>
            <div className="text-[20px] font-bold font-mono">{quote.quoteNo}</div>
            <div className="text-[12px] text-[#78716C]">
              Tarih: {new Date(quote.createdAt).toLocaleDateString("tr-TR")}
            </div>
            {quote.validUntil && (
              <div className="text-[12px] text-[#57534E] font-medium">
                Geçerlilik: {new Date(quote.validUntil).toLocaleDateString("tr-TR")}
              </div>
            )}
            <div className="pt-1">
              <span className="inline-block text-[11px] px-2.5 py-0.5 rounded-full bg-[#0F3D2E]/10 text-[#0F3D2E] font-semibold">
                {QUOTE_STATUS_LABELS[quote.status] ?? quote.status}
              </span>
            </div>
          </div>
        </div>

        {/* Customer Info */}
        <div className="grid grid-cols-2 gap-6 text-[13px]">
          <div className="space-y-1">
            <div className="text-[11px] font-semibold uppercase text-[#78716C]">
              Sayın / Firma
            </div>
            <div className="font-semibold text-[#141413] text-[15px]">
              {quote.customer.name}
            </div>
            {quote.customer.phone && (
              <div className="text-[#57534E]">{quote.customer.phone}</div>
            )}
            {quote.customer.address && (
              <div className="text-[#57534E]">{quote.customer.address}</div>
            )}
          </div>
          <div className="space-y-1 text-right">
            <div className="text-[11px] font-semibold uppercase text-[#78716C]">
              Para Birimi
            </div>
            <div className="font-semibold text-[#141413]">Türk Lirası (₺ TRY)</div>
            <div className="text-[12px] text-[#78716C]">
              KDV Oranı: %{vatRate}
            </div>
          </div>
        </div>

        {/* Quote Lines Table */}
        <table className="w-full text-[13px] border-collapse">
          <thead>
            <tr className="border-b-2 border-[#141413] text-left text-[11px] uppercase text-[#78716C]">
              <th className="py-2.5">#</th>
              <th className="py-2.5">Ürün / Hizmet Açıklaması</th>
              <th className="py-2.5 text-right">Miktar</th>
              <th className="py-2.5 text-right">Birim Fiyat</th>
              <th className="py-2.5 text-right">Tutar</th>
            </tr>
          </thead>
          <tbody className="divide-y divide-[#E5E2DC]">
            {quote.lines.map((line, idx) => (
              <tr key={line.id}>
                <td className="py-3 text-[#78716C] font-mono text-[12px]">
                  {idx + 1}
                </td>
                <td className="py-3 font-medium text-[#141413]">
                  {line.description}
                </td>
                <td className="py-3 text-right tabular">
                  {Number(line.quantity)}
                </td>
                <td className="py-3 text-right tabular">
                  ₺{Number(line.unitPrice).toLocaleString("tr-TR")}
                </td>
                <td className="py-3 text-right font-semibold tabular">
                  ₺{Number(line.total).toLocaleString("tr-TR")}
                </td>
              </tr>
            ))}
          </tbody>
        </table>

        {/* Totals & IBAN */}
        <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-6 pt-4 border-t hairline">
          <div className="space-y-3 max-w-sm text-[12px] text-[#57534E]">
            {quote.notes && (
              <div>
                <div className="text-[10px] font-semibold uppercase tracking-wider text-[#78716C] mb-1">
                  Teklif Notları & Koşullar
                </div>
                <p className="whitespace-pre-line leading-relaxed">{quote.notes}</p>
              </div>
            )}
            {quote.tenant.iban && (
              <div className="rounded-lg bg-[#FAF9F6] border hairline p-3 space-y-0.5">
                <div className="text-[10px] font-semibold uppercase tracking-wider text-[#78716C]">
                  Havale / EFT Ödeme IBAN
                </div>
                <div className="font-mono font-medium text-[#141413]">
                  {quote.tenant.iban}
                </div>
              </div>
            )}
          </div>

          <div className="w-full sm:w-72 space-y-2 text-[13px]">
            <div className="flex justify-between text-[#57534E]">
              <span>Ara Toplam</span>
              <span className="tabular font-medium">
                ₺{subtotal.toLocaleString("tr-TR")}
              </span>
            </div>
            {discount > 0 && (
              <div className="flex justify-between text-[#C2592B]">
                <span>İskonto</span>
                <span className="tabular font-medium">
                  -₺{discount.toLocaleString("tr-TR")}
                </span>
              </div>
            )}
            <div className="flex justify-between text-[#57534E]">
              <span>KDV (%{vatRate})</span>
              <span className="tabular font-medium">
                ₺{vatAmount.toLocaleString("tr-TR")}
              </span>
            </div>
            <div className="flex justify-between items-baseline pt-2.5 border-t border-[#141413] text-[15px]">
              <span className="font-semibold text-[#141413]">Genel Toplam</span>
              <span className="font-bold tabular text-[20px] text-[#0F3D2E]">
                ₺{total.toLocaleString("tr-TR")}
              </span>
            </div>
          </div>
        </div>

        {/* Approval Signatures */}
        <div className="grid grid-cols-2 gap-8 pt-10 text-[11.5px] text-[#78716C]">
          <div className="border-t hairline pt-2">
            <div className="font-semibold text-[#141413]">{quote.tenant.name}</div>
            <div>Yetkili İmza / Kaşe</div>
          </div>
          <div className="border-t hairline pt-2 text-right">
            <div className="font-semibold text-[#141413]">{quote.customer.name}</div>
            <div>Müşteri Onay / İmza</div>
          </div>
        </div>
      </article>
    </div>
  );
}
