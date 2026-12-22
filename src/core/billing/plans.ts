export type PaidPlanCode = "enterprise" | "starter" | "pro";
export type BillingCycle = "onetime" | "monthly" | "annual";

export const CUSTOM_SETUP_PRICE = 14900;

export const PLAN_LABELS: Record<string, string> = {
  trial: "İşbirik Bulut (Ücretsiz)",
  free: "İşbirik Bulut (Ücretsiz)",
  starter: "İşbirik Bulut (Ücretsiz)",
  pro: "İşbirik Bulut (Ücretsiz)",
  enterprise: "Firmanıza Özel Kurulum",
};

export function getPlanAmount(planCode: PaidPlanCode, cycle: BillingCycle): number {
  if (planCode === "enterprise") {
    return CUSTOM_SETUP_PRICE;
  }
  if (planCode === "pro") {
    return cycle === "annual" ? 7584 : 790;
  }
  if (planCode === "starter") {
    return cycle === "annual" ? 3744 : 390;
  }
  return CUSTOM_SETUP_PRICE;
}

export function getBankTransferInfo() {
  return {
    bankName:
      process.env.NEXT_PUBLIC_BILLING_BANK || "Ziraat Bankası / FAST",
    accountHolder:
      process.env.NEXT_PUBLIC_BILLING_ACCOUNT_NAME || "İbrahim Baltacıoğlu — İşbirik",
    iban:
      process.env.NEXT_PUBLIC_BILLING_IBAN ||
      "TR00 0001 0000 0000 0000 0000 00 (Yönetici IBAN bilgisi)",
  };
}
