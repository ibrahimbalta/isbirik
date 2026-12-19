export type PaidPlanCode = "starter" | "pro" | "enterprise";
export type BillingCycle = "monthly" | "annual";

export interface BillingPlanDef {
  code: PaidPlanCode;
  name: string;
  monthlyPrice: number;
  /** Total annual payment (12 months with 20% discount) */
  annualTotalPrice: number;
  /** Effective monthly price when billed annually */
  annualMonthlyEquivalent: number;
  highlighted?: boolean;
  desc: string;
  features: string[];
}

export const BILLING_PLANS: BillingPlanDef[] = [
  {
    code: "starter",
    name: "Başlangıç",
    monthlyPrice: 390,
    annualMonthlyEquivalent: 312,
    annualTotalPrice: 3744,
    desc: "Tek kişilik atölye ve esnaf işletmeleri için temel iş takibi.",
    features: [
      "1-2 Kullanıcı",
      "Sektöre Özel İş Emirleri & Müşteri Takibi",
      "WhatsApp Canlı Sipariş Linki",
      "PDF Teklif & İş Emri Çıktısı",
    ],
  },
  {
    code: "pro",
    name: "Atölye Pro",
    monthlyPrice: 790,
    annualMonthlyEquivalent: 632,
    annualTotalPrice: 7584,
    highlighted: true,
    desc: "Büyüyen imalat, servis ve montaj ekipleri için eksiksiz mini-ERP.",
    features: [
      "10 Kullanıcıya Kadar Ekip & Rol Yetkilendirme",
      "Sınırsız AI Sektör Uyarlama & Özel Kayıt Modülleri",
      "Stok, Reçete, Maliyet & Kârlılık Analizi",
      "Önce/Sonra Fotoğraf + Dijital Teslim Onayı",
    ],
  },
  {
    code: "enterprise",
    name: "Kurumsal",
    monthlyPrice: 1890,
    annualMonthlyEquivalent: 1512,
    annualTotalPrice: 18144,
    desc: "Çok şubeli, kendi alan adı veya kendi sunucusunda tam kontrol isteyen işletmeler.",
    features: [
      "Sınırsız Kullanıcı & Gelişmiş Denetim Kaydı",
      "Kendi Alan Adı (panel.firmaniz.com) & Özel Sunucu Kurulumu",
      "Öncelikli WhatsApp / Telefon Destek Hattı",
      "Excel/CSV Toplu Aktarım & Tam Yedekleme Desteği",
    ],
  },
];

export const PLAN_LABELS: Record<string, string> = {
  trial: "Deneme (14 Gün)",
  starter: "Başlangıç",
  pro: "Atölye Pro",
  enterprise: "Kurumsal",
};

export function getPlanAmount(planCode: PaidPlanCode, cycle: BillingCycle): number {
  const plan = BILLING_PLANS.find((p) => p.code === planCode);
  if (!plan) return 0;
  return cycle === "annual" ? plan.annualTotalPrice : plan.monthlyPrice;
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
