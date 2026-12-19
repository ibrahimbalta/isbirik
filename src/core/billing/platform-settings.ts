import { prisma } from "@/core/db/prisma";
import { getBankTransferInfo } from "./plans";

export interface PlatformBillingSettings {
  bankName: string;
  accountHolder: string;
  iban: string;
  paymentNote: string | null;
}

export async function getPlatformBillingSettings(): Promise<PlatformBillingSettings> {
  const row = await prisma.platformSetting.findUnique({
    where: { id: "default" },
  });

  if (row) {
    return {
      bankName: row.bankName,
      accountHolder: row.accountHolder,
      iban: row.iban,
      paymentNote: row.paymentNote,
    };
  }

  const fallback = getBankTransferInfo();
  return {
    bankName: fallback.bankName,
    accountHolder: fallback.accountHolder,
    iban: fallback.iban,
    paymentNote: "Açıklama kısmına işletme adınızı yazmanız yeterlidir.",
  };
}
