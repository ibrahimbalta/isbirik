import { notFound } from "next/navigation";
import { resolvePublicTrackingToken } from "@/modules/tracking/tracking.service";
import { PublicQuoteApproveButton } from "@/components/tracking/PublicQuoteApproveButton";
import { PublicDeliveryConfirmButton } from "@/components/tracking/PublicDeliveryConfirmButton";

export const dynamic = "force-dynamic";

export default async function PublicTrackingPage({
  params,
}: {
  params: Promise<{ token: string }>;
}) {
  const { token } = await params;
  const tracking = await resolvePublicTrackingToken(token);

  if (!tracking) {
    notFound();
  }

  const currentIndex =
    tracking.stages?.findIndex((s) => s.key === tracking.currentStageKey) ?? -1;

  return (
    <div className="min-h-screen bg-[#FAF9F6] text-[#141413] py-10 px-4">
      <div className="max-w-md mx-auto rounded-2xl border hairline bg-white overflow-hidden shadow-[0_16px_44px_-24px_rgba(20,20,19,0.2)]">
        {/* Header */}
        <div className="bg-[#0F3D2E] text-[#FAF9F6] px-6 py-5 space-y-2">
          <div className="flex items-center justify-between text-[11px] opacity-80">
            <span>Canlı Sipariş Takibi</span>
            <span className="font-mono-code">{tracking.referenceNo}</span>
          </div>
          <div className="flex items-center gap-3">
            {tracking.companyLogoUrl && (
              /* eslint-disable-next-line @next/next/no-img-element */
              <img
                src={tracking.companyLogoUrl}
                alt={tracking.companyName}
                className="h-10 max-w-24 object-contain rounded bg-white p-1 shrink-0"
              />
            )}
            <div>
              <h1 className="text-[18px] font-semibold leading-tight">
                {tracking.companyName}
              </h1>
              <p className="text-[13px] opacity-90">{tracking.title}</p>
            </div>
          </div>
        </div>

        {/* Body */}
        <div className="p-6 space-y-5">
          <div className="flex items-center justify-between text-[13px] pb-4 border-b hairline">
            <span className="text-[#78716C]">Sayın</span>
            <span className="font-semibold">{tracking.customerFirstName}</span>
          </div>

          {tracking.dueDate && (
            <div className="flex items-center justify-between text-[13px] pb-4 border-b hairline">
              <span className="text-[#78716C]">Tahmini Teslim / Geçerlilik</span>
              <span className="font-semibold tabular">
                {new Date(tracking.dueDate).toLocaleDateString("tr-TR")}
              </span>
            </div>
          )}

          {/* Work Order Stage Stepper */}
          {tracking.entityType === "WORK_ORDER" && tracking.stages && (
            <div className="space-y-3">
              <div className="text-[11px] font-semibold uppercase tracking-[0.12em] text-[#78716C]">
                Üretim / İş Aşamaları
              </div>
              <div className="space-y-3">
                {tracking.stages.map((stage, idx) => {
                  const done = idx < currentIndex;
                  const active = idx === currentIndex;
                  return (
                    <div
                      key={stage.key}
                      className={`flex items-center gap-3 text-[13px] ${
                        !done && !active ? "opacity-45" : ""
                      }`}
                    >
                      <span
                        className={`w-6 h-6 rounded-full flex items-center justify-center text-[11px] font-semibold shrink-0 ${
                          done
                            ? "bg-[#0F3D2E] text-white"
                            : active
                              ? "bg-[#C2592B] text-white"
                              : "border border-[#A8A29E] text-[#78716C]"
                        }`}
                      >
                        {done ? "✓" : idx + 1}
                      </span>
                      <span
                        className={
                          active
                            ? "font-semibold text-[#141413]"
                            : done
                              ? "text-[#57534E] line-through"
                              : "text-[#57534E]"
                        }
                      >
                        {stage.label}
                      </span>
                    </div>
                  );
                })}
              </div>
            </div>
          )}

          {/* Uploaded Before/After Photos */}
          {tracking.photos && tracking.photos.length > 0 && (
            <div className="space-y-2 pt-2 border-t hairline">
              <div className="text-[11px] font-semibold uppercase tracking-[0.12em] text-[#78716C]">
                İş / Teslimat Fotoğrafları
              </div>
              <div className="grid grid-cols-2 gap-2">
                {tracking.photos.map((photo) => (
                  <div
                    key={photo.id}
                    className="rounded-lg border hairline overflow-hidden bg-[#FAF9F6]"
                  >
                    {/* eslint-disable-next-line @next/next/no-img-element */}
                    <img
                      src={photo.dataUrl}
                      alt={photo.label}
                      className="w-full h-24 object-cover"
                    />
                    <div className="px-2 py-1 text-[11px] font-medium text-[#57534E]">
                      {photo.label}
                    </div>
                  </div>
                ))}
              </div>
            </div>
          )}

          {/* Quote Approval */}
          {tracking.entityType === "QUOTE" && tracking.quoteStatus && (
            <PublicQuoteApproveButton
              token={token}
              initialStatus={tracking.quoteStatus}
            />
          )}

          {/* Digital Delivery Confirmation for Work Orders */}
          {tracking.entityType === "WORK_ORDER" && (
            <PublicDeliveryConfirmButton
              token={token}
              initialApprovedAt={tracking.deliveryApprovedAt ?? null}
            />
          )}

          {/* Financial Summary */}
          <div className="pt-4 border-t hairline space-y-1.5 text-[13px]">
            <div className="flex items-center justify-between">
              <span className="text-[#78716C]">Toplam Tutar</span>
              <span className="font-semibold tabular text-[#141413]">
                ₺{tracking.totalAmount.toLocaleString("tr-TR")}
              </span>
            </div>
            {tracking.entityType === "WORK_ORDER" && tracking.paidAmount > 0 && (
              <div className="flex items-center justify-between text-[12px]">
                <span className="text-[#78716C]">Alınan Tahsilat</span>
                <span className="font-medium tabular text-[#0F3D2E]">
                  ₺{tracking.paidAmount.toLocaleString("tr-TR")}
                </span>
              </div>
            )}
            {tracking.entityType === "WORK_ORDER" && tracking.remainingBalance > 0 && (
              <div className="flex items-center justify-between text-[13px] pt-1">
                <span className="text-[#57534E] font-medium">Kalan Bakiye</span>
                <span className="font-bold tabular text-[#C2592B]">
                  ₺{tracking.remainingBalance.toLocaleString("tr-TR")}
                </span>
              </div>
            )}
          </div>

          {tracking.companyIban && (
            <div className="rounded-lg bg-[#FAF9F6] border hairline p-3 text-center space-y-1">
              <div className="text-[10px] font-semibold uppercase tracking-wider text-[#78716C]">
                Ödeme için Havale / EFT IBAN
              </div>
              <div className="font-mono text-[12px] font-medium text-[#141413] select-all break-all">
                {tracking.companyIban}
              </div>
            </div>
          )}

          {tracking.companyPhone && (
            <div className="text-center text-[12px] text-[#78716C] pt-1">
              İletişim:{" "}
              <span className="font-medium text-[#141413]">
                {tracking.companyPhone}
              </span>
            </div>
          )}
        </div>

        <div className="px-6 py-3 bg-[#FAF9F6] border-t hairline text-center text-[11px] text-[#78716C]">
          Altyapı: <strong className="text-[#141413]">işbirik</strong>
        </div>
      </div>
    </div>
  );
}
