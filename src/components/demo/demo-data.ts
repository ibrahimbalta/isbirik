export type DemoSectorId = "mobilya" | "oto_servis" | "soba_imalat";

export interface DemoStage {
  key: string;
  label: string;
  color: string;
}

export interface DemoWorkOrder {
  id: string;
  orderNo: string;
  customerName: string;
  customerPhone: string;
  title: string;
  stageKey: string;
  totalAmount: number;
  paidAmount: number;
  dueDateLabel: string;
  isTodayDue?: boolean;
  isOverdue?: boolean;
  meta: { label: string; value: string }[];
}

export interface DemoCheckItem {
  id: string;
  customerName: string;
  kind: "Alınan Çek" | "Alınan Senet" | "Verilen Çek";
  amount: number;
  dueLabel: string;
  dueSoon?: boolean;
  status: "BEKLIYOR" | "TAHSIL_EDILDI";
  bankOrNote: string;
}

export interface DemoCashEntry {
  id: string;
  type: "COLLECTION" | "EXPENSE";
  amount: number;
  description: string;
  method: "Nakit" | "Havale / EFT" | "Kredi Kartı";
  timeLabel: string;
}

export interface DemoQuote {
  id: string;
  quoteNo: string;
  customerName: string;
  title: string;
  status: "SENT" | "APPROVED";
  validUntil: string;
  vatRate: number;
  lines: { name: string; qty: number; unit: string; unitPrice: number }[];
}

export interface DemoSectorDataset {
  id: DemoSectorId;
  shortLabel: string;
  companyName: string;
  sectorTitle: string;
  iban: string;
  phone: string;
  workOrderLabel: string;
  stages: DemoStage[];
  workOrders: DemoWorkOrder[];
  checks: DemoCheckItem[];
  cashEntries: DemoCashEntry[];
  quotes: DemoQuote[];
}

export const DEMO_SECTORS: Record<DemoSectorId, DemoSectorDataset> = {
  mobilya: {
    id: "mobilya",
    shortLabel: "Mobilya & Marangoz",
    companyName: "Aksoy Özel Ölçü Mobilya",
    sectorTitle: "Mobilya & Marangoz Atölyesi",
    iban: "TR48 0006 2000 4120 0006 2948 11",
    phone: "0532 418 22 90",
    workOrderLabel: "Atölye Siparişleri",
    stages: [
      { key: "olcu", label: "Ölçü & Tasarım", color: "#3B82F6" },
      { key: "kesim", label: "Kesim & Bantlama", color: "#F59E0B" },
      { key: "montaj", label: "Adreste Montaj", color: "#8B5CF6" },
      { key: "teslim", label: "Teslim Edildi", color: "#10B981" },
    ],
    workOrders: [
      {
        id: "m-1",
        orderNo: "İE-2026-104",
        customerName: "Ahmet Yılmaz",
        customerPhone: "905321112233",
        title: "L Tipi Lake Mutfak Dolabı + Kuvars Tezgah",
        stageKey: "kesim",
        totalAmount: 86000,
        paidAmount: 40000,
        dueDateLabel: "Bugün 17:00",
        isTodayDue: true,
        meta: [
          { label: "Ölçü", value: "420 × 240 cm" },
          { label: "Plaka / Renk", value: "Mat Kaşmir Lake" },
          { label: "Montaj", value: "Ümraniye / İstanbul" },
        ],
      },
      {
        id: "m-2",
        orderNo: "İE-2026-105",
        customerName: "Selin Karahan",
        customerPhone: "905334445566",
        title: "Sürgülü Aynalı Yatak Odası Gardırop",
        stageKey: "montaj",
        totalAmount: 54000,
        paidAmount: 30000,
        dueDateLabel: "Yarın",
        meta: [
          { label: "Ölçü", value: "280 × 250 × 65 cm" },
          { label: "Plaka / Renk", value: "Doğal Meşe MDF" },
          { label: "Montaj", value: "Kadıköy / İstanbul" },
        ],
      },
      {
        id: "m-3",
        orderNo: "İE-2026-106",
        customerName: "Mehmet Demir (Mimarlık)",
        customerPhone: "905357778899",
        title: "Ofis Resepsiyon Bankosu & Dosya Dolabı",
        stageKey: "olcu",
        totalAmount: 68500,
        paidAmount: 20000,
        dueDateLabel: "2 gün gecikti",
        isOverdue: true,
        meta: [
          { label: "Ölçü", value: "310 × 115 cm" },
          { label: "Plaka / Renk", value: "Antrasit + Ceviz Çıta" },
          { label: "Montaj", value: "Ataşehir / İstanbul" },
        ],
      },
      {
        id: "m-4",
        orderNo: "İE-2026-101",
        customerName: "Fatma Özkan",
        customerPhone: "905421119988",
        title: "TV Ünitesi & Kitaplık Duvar Modülü",
        stageKey: "teslim",
        totalAmount: 32000,
        paidAmount: 32000,
        dueDateLabel: "Tamamlandı",
        meta: [
          { label: "Ölçü", value: "260 × 220 cm" },
          { label: "Plaka / Renk", value: "Krem Mat Lake" },
        ],
      },
    ],
    checks: [
      {
        id: "mc-1",
        customerName: "Mehmet Demir (Mimarlık)",
        kind: "Alınan Çek",
        amount: 48500,
        dueLabel: "4 gün kaldı",
        dueSoon: true,
        status: "BEKLIYOR",
        bankOrNote: "Garanti BBVA · Çek #88412",
      },
      {
        id: "mc-2",
        customerName: "Kastamonu Entegre Bayii",
        kind: "Verilen Çek",
        amount: 26000,
        dueLabel: "12 gün kaldı",
        status: "BEKLIYOR",
        bankOrNote: "MDF Plaka Alımı",
      },
    ],
    cashEntries: [
      {
        id: "mk-1",
        type: "COLLECTION",
        amount: 40000,
        description: "Ahmet Yılmaz — Mutfak Dolabı Kapora",
        method: "Havale / EFT",
        timeLabel: "Bugün 10:15",
      },
      {
        id: "mk-2",
        type: "EXPENSE",
        amount: 14200,
        description: "Hırdavat, Frenli Ray & Menteşe Alımı",
        method: "Kredi Kartı",
        timeLabel: "Bugün 11:40",
      },
      {
        id: "mk-3",
        type: "COLLECTION",
        amount: 18000,
        description: "Selin Karahan — Ara Ödeme",
        method: "Nakit",
        timeLabel: "Bugün 14:20",
      },
    ],
    quotes: [
      {
        id: "mq-1",
        quoteNo: "TKL-2026-042",
        customerName: "Ahmet Yılmaz",
        title: "L Tipi Lake Mutfak Dolabı & Montaj Teklifi",
        status: "APPROVED",
        validUntil: "25 Aralık 2026",
        vatRate: 20,
        lines: [
          { name: "Alt & Üst Lake Mutfak Dolabı (MDF Gövde)", qty: 6.5, unit: "m", unitPrice: 8200 },
          { name: "Çimstone Kuvars Tezgah + Evye Montajı", qty: 4.2, unit: "m", unitPrice: 3600 },
          { name: "Frenli Tandem Çekmece & Nakliye/Montaj", qty: 1, unit: "set", unitPrice: 3250 },
        ],
      },
      {
        id: "mq-2",
        quoteNo: "TKL-2026-043",
        customerName: "Burak Şahin",
        title: "Banyo Dolabı & Çamaşır Makinesi Kabini",
        status: "SENT",
        validUntil: "28 Aralık 2026",
        vatRate: 20,
        lines: [
          { name: "Suya Dayanıklı MDFLam Banyo Dolabı", qty: 1, unit: "adet", unitPrice: 16500 },
          { name: "LED Aydınlatmalı Ayna Dolabı", qty: 1, unit: "adet", unitPrice: 5500 },
        ],
      },
    ],
  },

  oto_servis: {
    id: "oto_servis",
    shortLabel: "Oto Servis & Bakım",
    companyName: "Yıldız Özel Oto Servis",
    sectorTitle: "Oto Servis & Bakım Merkezi",
    iban: "TR12 0001 0012 8845 1020 3300 01",
    phone: "0533 610 44 80",
    workOrderLabel: "Servis İş Emirleri",
    stages: [
      { key: "kabul", label: "Araç Kabul", color: "#3B82F6" },
      { key: "tespit", label: "Arıza Tespiti", color: "#F59E0B" },
      { key: "onarim", label: "Onarım & Parça", color: "#8B5CF6" },
      { key: "teslim", label: "Teslime Hazır", color: "#10B981" },
    ],
    workOrders: [
      {
        id: "o-1",
        orderNo: "OS-2026-312",
        customerName: "Murat Kaya",
        customerPhone: "905325551234",
        title: "34 KLM 482 · BMW 320i — Triger Zincir & Periyodik Bakım",
        stageKey: "onarim",
        totalAmount: 34500,
        paidAmount: 15000,
        dueDateLabel: "Bugün 18:00",
        isTodayDue: true,
        meta: [
          { label: "Plaka", value: "34 KLM 482" },
          { label: "Kilometre", value: "148.200 km" },
          { label: "Usta", value: "Hasan Usta (Lift 2)" },
        ],
      },
      {
        id: "o-2",
        orderNo: "OS-2026-313",
        customerName: "Zeynep Arslan",
        customerPhone: "905368881122",
        title: "06 TR 912 · VW Passat — DSG Kavrama & Mekatronik",
        stageKey: "tespit",
        totalAmount: 42000,
        paidAmount: 10000,
        dueDateLabel: "Yarın",
        meta: [
          { label: "Plaka", value: "06 TR 912" },
          { label: "Kilometre", value: "182.400 km" },
          { label: "Şikayet", value: "Vites geçişinde titreme" },
        ],
      },
      {
        id: "o-3",
        orderNo: "OS-2026-314",
        customerName: "Kaan Filo Kiralama",
        customerPhone: "905302223344",
        title: "35 ABC 104 · Ford Focus — Ön Fren Disk & Balata + Yağ",
        stageKey: "teslim",
        totalAmount: 12800,
        paidAmount: 0,
        dueDateLabel: "1 gün gecikti",
        isOverdue: true,
        meta: [
          { label: "Plaka", value: "35 ABC 104" },
          { label: "Kilometre", value: "96.500 km" },
          { label: "Cari", value: "Filo Hesabı" },
        ],
      },
      {
        id: "o-4",
        orderNo: "OS-2026-315",
        customerName: "Emre Çelik",
        customerPhone: "905449990011",
        title: "34 VRT 771 · Renault Megane — 10.000 km Bakım",
        stageKey: "kabul",
        totalAmount: 6400,
        paidAmount: 6400,
        dueDateLabel: "Bugün 16:30",
        isTodayDue: true,
        meta: [
          { label: "Plaka", value: "34 VRT 771" },
          { label: "Kilometre", value: "64.000 km" },
        ],
      },
    ],
    checks: [
      {
        id: "oc-1",
        customerName: "Kaan Filo Kiralama",
        kind: "Alınan Çek",
        amount: 38500,
        dueLabel: "3 gün kaldı",
        dueSoon: true,
        status: "BEKLIYOR",
        bankOrNote: "İş Bankası · Filo Bakım Çeki",
      },
    ],
    cashEntries: [
      {
        id: "ok-1",
        type: "COLLECTION",
        amount: 15000,
        description: "Murat Kaya (34 KLM 482) — Parça Avansı",
        method: "Kredi Kartı",
        timeLabel: "Bugün 09:45",
      },
      {
        id: "ok-2",
        type: "EXPENSE",
        amount: 11800,
        description: "Bosch Yedek Parça & 5W-30 Motor Yağı",
        method: "Havale / EFT",
        timeLabel: "Bugün 11:10",
      },
      {
        id: "ok-3",
        type: "COLLECTION",
        amount: 6400,
        description: "Emre Çelik (34 VRT 771) — Periyodik Bakım",
        method: "Nakit",
        timeLabel: "Bugün 13:30",
      },
    ],
    quotes: [
      {
        id: "oq-1",
        quoteNo: "SRV-2026-188",
        customerName: "Zeynep Arslan",
        title: "06 TR 912 VW Passat — DSG Kavrama Revizyon Teklifi",
        status: "SENT",
        validUntil: "23 Aralık 2026",
        vatRate: 20,
        lines: [
          { name: "LuK Orijinal DSG Kavrama Seti", qty: 1, unit: "set", unitPrice: 21500 },
          { name: "Şanzıman Yağı & Filtre Değişimi", qty: 1, unit: "set", unitPrice: 4500 },
          { name: "Sökme-Takma, Adaptasyon & Test İşçiliği", qty: 1, unit: "iş", unitPrice: 9000 },
        ],
      },
    ],
  },

  soba_imalat: {
    id: "soba_imalat",
    shortLabel: "Soba & Metal İmalat",
    companyName: "Anadolu Döküm Soba İmalat",
    sectorTitle: "Soba & Metal İmalat Fabrikası",
    iban: "TR77 0004 6008 9188 8000 1452 09",
    phone: "0532 790 15 30",
    workOrderLabel: "Üretim Emirleri",
    stages: [
      { key: "lazer", label: "Lazer & Büküm", color: "#3B82F6" },
      { key: "kaynak", label: "Kaynak & Montaj", color: "#F59E0B" },
      { key: "boya", label: "Fırın Boya & Cam", color: "#8B5CF6" },
      { key: "sevk", label: "Sevke Hazır", color: "#10B981" },
    ],
    workOrders: [
      {
        id: "s-1",
        orderNo: "ÜR-2026-088",
        customerName: "Erzurum Isı Sistemleri (Bayi)",
        customerPhone: "905323334455",
        title: "20 Adet 80'lik Döküm Kuzine Soba (Parti #44)",
        stageKey: "boya",
        totalAmount: 196000,
        paidAmount: 100000,
        dueDateLabel: "Bugün 17:30",
        isTodayDue: true,
        meta: [
          { label: "Model", value: "Kuzine 80-Döküm" },
          { label: "Sac Kalınlığı", value: "3mm DKP + Döküm Kapak" },
          { label: "Sevkiyat", value: "Ambar / Erzurum" },
        ],
      },
      {
        id: "s-2",
        orderNo: "ÜR-2026-089",
        customerName: "Bolu Dağ Evleri Ltd.",
        customerPhone: "905346667788",
        title: "8 Adet 12 kW Otomatik Pelet Soba (Camlı)",
        stageKey: "kaynak",
        totalAmount: 152000,
        paidAmount: 75000,
        dueDateLabel: "2 gün kaldı",
        meta: [
          { label: "Model", value: "Pelet Pro 12kW" },
          { label: "Yakıt", value: "6mm Çam Peleti" },
          { label: "Renk", value: "Mat Antrasit Isı Boya" },
        ],
      },
      {
        id: "s-3",
        orderNo: "ÜR-2026-090",
        customerName: "Kastamonu Yapı Market",
        customerPhone: "905371112200",
        title: "15 Adet Şömine Tipi Odun Sobası + Boru Seti",
        stageKey: "lazer",
        totalAmount: 112500,
        paidAmount: 30000,
        dueDateLabel: "1 gün gecikti",
        isOverdue: true,
        meta: [
          { label: "Model", value: "Şömine S-600" },
          { label: "Seri No", value: "SN-260901 .. 260915" },
        ],
      },
    ],
    checks: [
      {
        id: "sc-1",
        customerName: "Erzurum Isı Sistemleri (Bayi)",
        kind: "Alınan Çek",
        amount: 96000,
        dueLabel: "5 gün kaldı",
        dueSoon: true,
        status: "BEKLIYOR",
        bankOrNote: "Ziraat Bankası · Bayi Partisi",
      },
      {
        id: "sc-2",
        customerName: "Karabük Sac & Demir A.Ş.",
        kind: "Verilen Çek",
        amount: 64000,
        dueLabel: "14 gün kaldı",
        status: "BEKLIYOR",
        bankOrNote: "3mm DKP Rulo Sac",
      },
    ],
    cashEntries: [
      {
        id: "sk-1",
        type: "COLLECTION",
        amount: 75000,
        description: "Bolu Dağ Evleri — Pelet Soba Sipariş Avansı",
        method: "Havale / EFT",
        timeLabel: "Bugün 10:05",
      },
      {
        id: "sk-2",
        type: "EXPENSE",
        amount: 22400,
        description: "Seramik Şömine Camı & Isıya Dayanıklı Boya",
        method: "Havale / EFT",
        timeLabel: "Bugün 12:30",
      },
    ],
    quotes: [
      {
        id: "sq-1",
        quoteNo: "İML-2026-071",
        customerName: "Erzurum Isı Sistemleri (Bayi)",
        title: "20 Adet 80'lik Döküm Kuzine Bayi Teklifi",
        status: "APPROVED",
        validUntil: "30 Aralık 2026",
        vatRate: 20,
        lines: [
          { name: "80'lik Döküm Kapaklı Kuzine Soba (3mm Sac)", qty: 20, unit: "adet", unitPrice: 7800 },
          { name: "Isıya Dayanıklı Seramik Cam + Emaye Boru Seti", qty: 20, unit: "set", unitPrice: 365 },
        ],
      },
    ],
  },
};
