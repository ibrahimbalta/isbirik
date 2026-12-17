import {
  WorkspaceBlueprint,
  workspaceBlueprintSchema,
} from "./blueprint.schema";

export type PilotSectorKey =
  | "furniture_manufacturing"
  | "stove_manufacturing"
  | "automotive_service"
  | "field_technical_service";

export interface SectorTemplateMeta {
  key: PilotSectorKey;
  title: string;
  shortDesc: string;
  samplePrompt: string;
  blueprint: WorkspaceBlueprint;
}

const RAW_TEMPLATES: Record<PilotSectorKey, SectorTemplateMeta> = {
  furniture_manufacturing: {
    key: "furniture_manufacturing",
    title: "Mobilya & Marangoz İmalatı",
    shortDesc: "Özel ölçü sipariş, kesim, bantlama, montaj ve plaka takibi",
    samplePrompt:
      "Özel ölçü mutfak dolabı ve gardırop imalatı yapıyoruz; ölçü alıp kesimden sonra adreste montaj yapıyoruz.",
    blueprint: {
      schemaVersion: "1.0",
      sectorKey: "furniture_manufacturing",
      displayName: "Özel Ölçü Mobilya İmalatı",
      businessModel: ["custom_manufacturing", "sales", "installation"],
      confidence: 0.97,
      terminology: {
        customer: "Müşteri",
        workOrder: "İmalat Siparişi",
        catalogItem: "Plaka & Aksesuar",
        quote: "Keşif Teklifi",
      },
      enabledModules: [
        "customers",
        "quotes",
        "work_orders",
        "inventory",
        "finance",
        "tracking_link",
      ],
      navigation: [
        { key: "dashboard", label: "Özet Panel", module: "core" },
        { key: "customers", label: "Müşteriler", module: "customers" },
        { key: "quotes", label: "Keşif & Teklifler", module: "quotes" },
        { key: "work_orders", label: "Kesim & İmalat", module: "work_orders" },
        { key: "inventory", label: "Plaka & Aksesuar", module: "inventory" },
        { key: "finance", label: "Tahsilat & Cari", module: "finance" },
      ],
      workflowStages: [
        { key: "measured", label: "Ölçü Alındı", order: 1, isTerminal: false, triggersStockDeduction: false },
        { key: "cutting", label: "Kesimde", order: 2, isTerminal: false, triggersStockDeduction: true },
        { key: "banding", label: "Bantlama & Hazırlık", order: 3, isTerminal: false, triggersStockDeduction: false },
        { key: "installation", label: "Adreste Montaj", order: 4, isTerminal: false, triggersStockDeduction: false },
        { key: "delivered", label: "Teslim Edildi", order: 5, isTerminal: true, triggersStockDeduction: false },
      ],
      customFields: {
        work_orders: [
          {
            key: "product_type",
            label: "Ürün Tipi",
            type: "select",
            required: true,
            options: ["Mutfak Dolabı", "Gardırop", "TV Ünitesi", "Banyo Dolabı", "Giyinme Odası"],
          },
          {
            key: "dimensions",
            label: "Ölçü (En×Boy×Derinlik)",
            type: "text",
            required: true,
            placeholder: "Örn. 420×240×60 cm",
          },
          {
            key: "material_code",
            label: "Plaka / Renk Kodu",
            type: "text",
            required: false,
            placeholder: "Örn. Lake Beyaz / Antrasit MDF",
          },
          {
            key: "install_address",
            label: "Montaj Adresi",
            type: "textarea",
            required: false,
          },
        ],
        customers: [],
      },
      dashboardWidgets: [
        { key: "stage_count", label: "Kesimdeki Sipariş", config: { stageKey: "cutting" } },
        { key: "upcoming_due", label: "Bu Hafta Montaj", config: { days: 7 } },
        { key: "open_quotes_total", label: "Açık Teklifler", config: {} },
        { key: "low_stock_count", label: "Kritik Plaka Stoğu", config: {} },
      ],
      inventoryMode: "custom_material_list",
    },
  },

  stove_manufacturing: {
    key: "stove_manufacturing",
    title: "Soba & Metal İmalatı",
    shortDesc: "Model reçetesi, sac/döküm stoğu, seri/parti no ve bayi sevkiyatı",
    samplePrompt:
      "Pelet ve döküm kuzine soba üretimi yapıyoruz; bayilere toptan sevkiyat ve reçeteli sac stoğu takip ediyoruz.",
    blueprint: {
      schemaVersion: "1.0",
      sectorKey: "stove_manufacturing",
      displayName: "Soba & Metal İmalatı",
      businessModel: ["series_manufacturing", "wholesale_dealer", "sales"],
      confidence: 0.98,
      terminology: {
        customer: "Bayi / Müşteri",
        workOrder: "İmalat Emri",
        catalogItem: "Soba Modeli / Hammadde",
        quote: "Bayi Teklifi",
      },
      enabledModules: [
        "customers",
        "quotes",
        "work_orders",
        "inventory",
        "finance",
        "tracking_link",
      ],
      navigation: [
        { key: "dashboard", label: "Özet Panel", module: "core" },
        { key: "customers", label: "Bayiler & Müşteriler", module: "customers" },
        { key: "quotes", label: "Teklifler", module: "quotes" },
        { key: "work_orders", label: "İmalat Emirleri", module: "work_orders" },
        { key: "inventory", label: "Sac & Döküm Stok", module: "inventory" },
        { key: "finance", label: "Bayi Cari & Tahsilat", module: "finance" },
      ],
      workflowStages: [
        { key: "ordered", label: "Sipariş Alındı", order: 1, isTerminal: false, triggersStockDeduction: false },
        { key: "laser_weld", label: "Lazer & Kaynak", order: 2, isTerminal: false, triggersStockDeduction: true },
        { key: "painting", label: "Isıya Dayanıklı Boya", order: 3, isTerminal: false, triggersStockDeduction: false },
        { key: "quality_ready", label: "Kalite & Sevkiyat Hazır", order: 4, isTerminal: false, triggersStockDeduction: false },
        { key: "shipped", label: "Sevk Edildi", order: 5, isTerminal: true, triggersStockDeduction: false },
      ],
      customFields: {
        work_orders: [
          {
            key: "stove_model",
            label: "Soba Modeli",
            type: "text",
            required: true,
            placeholder: "Örn. Kuzine Pro 90 / Pelet X200",
          },
          {
            key: "fuel_type",
            label: "Yakıt Tipi",
            type: "select",
            required: true,
            options: ["Odun", "Pelet", "Kömür", "Katı Yakıt / Çoklu"],
          },
          {
            key: "sheet_thickness",
            label: "Sac Kalınlığı (mm)",
            type: "text",
            required: false,
            placeholder: "Örn. 3mm DKP Sac",
          },
          {
            key: "batch_serial",
            label: "Parti / Seri No",
            type: "text",
            required: false,
            placeholder: "Örn. #KP-240",
          },
        ],
        customers: [
          {
            key: "dealer_region",
            label: "Bayi Bölgesi / İl",
            type: "text",
            required: false,
          },
        ],
      },
      dashboardWidgets: [
        { key: "stage_count", label: "Üretimdeki Partiler", config: { stageKey: "laser_weld" } },
        { key: "stage_count", label: "Sevkiyat Hazır", config: { stageKey: "quality_ready" } },
        { key: "monthly_collections", label: "Aylık Tahsilat", config: {} },
        { key: "low_stock_count", label: "Kritik Hammadde", config: {} },
      ],
      inventoryMode: "recipe_bom",
    },
  },

  automotive_service: {
    key: "automotive_service",
    title: "Oto Servis & Mekanik Bakım",
    shortDesc: "Araç kabul, plaka geçmişi, arıza tespiti, yedek parça ve teslim",
    samplePrompt:
      "Oto mekanik bakım ve onarım servisi işletiyoruz; plaka bazlı araç kabul, arıza tespiti ve yedek parça takibi yapıyoruz.",
    blueprint: {
      schemaVersion: "1.0",
      sectorKey: "automotive_service",
      displayName: "Oto Servis & Bakım",
      businessModel: ["repair_service", "sales"],
      confidence: 0.96,
      terminology: {
        customer: "Araç Sahibi",
        workOrder: "Servis İş Emri",
        catalogItem: "Yedek Parça",
        quote: "Arıza Teklifi",
      },
      enabledModules: [
        "customers",
        "quotes",
        "work_orders",
        "inventory",
        "finance",
        "tracking_link",
      ],
      navigation: [
        { key: "dashboard", label: "Özet Panel", module: "core" },
        { key: "customers", label: "Müşteriler & Araçlar", module: "customers" },
        { key: "quotes", label: "Arıza Teklifleri", module: "quotes" },
        { key: "work_orders", label: "Servis İş Emirleri", module: "work_orders" },
        { key: "inventory", label: "Yedek Parça", module: "inventory" },
        { key: "finance", label: "Kasa & Tahsilat", module: "finance" },
      ],
      workflowStages: [
        { key: "intake", label: "Araç Kabul", order: 1, isTerminal: false, triggersStockDeduction: false },
        { key: "diagnosis", label: "Arıza Tespiti", order: 2, isTerminal: false, triggersStockDeduction: false },
        { key: "repair", label: "Onarım & Parça", order: 3, isTerminal: false, triggersStockDeduction: true },
        { key: "ready", label: "Teslime Hazır", order: 4, isTerminal: false, triggersStockDeduction: false },
        { key: "delivered", label: "Teslim Edildi", order: 5, isTerminal: true, triggersStockDeduction: false },
      ],
      customFields: {
        work_orders: [
          {
            key: "plate_number",
            label: "Plaka",
            type: "text",
            required: true,
            placeholder: "Örn. 34 KLM 482",
          },
          {
            key: "vehicle_model",
            label: "Marka / Model",
            type: "text",
            required: true,
            placeholder: "Örn. VW Passat 1.6 TDI",
          },
          {
            key: "mileage_km",
            label: "Kilometre (km)",
            type: "number",
            required: false,
          },
          {
            key: "fault_summary",
            label: "Şikayet / Arıza Özeti",
            type: "textarea",
            required: false,
          },
        ],
        customers: [],
      },
      dashboardWidgets: [
        { key: "stage_count", label: "Onarımdaki Araçlar", config: { stageKey: "repair" } },
        { key: "stage_count", label: "Teslime Hazır", config: { stageKey: "ready" } },
        { key: "monthly_collections", label: "Aylık Kasa", config: {} },
        { key: "low_stock_count", label: "Kritik Parça Stoğu", config: {} },
      ],
      inventoryMode: "parts_consumption",
    },
  },

  field_technical_service: {
    key: "field_technical_service",
    title: "Saha & Teknik Servis",
    shortDesc: "Elektrik, kombi, tesisat ve klima servisleri için randevu ve ekip takibi",
    samplePrompt:
      "Kombi, klima ve tesisat alanında saha teknik servisi veriyoruz; teknisyen ataması ve adreste servis formu oluşturuyoruz.",
    blueprint: {
      schemaVersion: "1.0",
      sectorKey: "field_technical_service",
      displayName: "Saha & Teknik Servis",
      businessModel: ["field_service", "repair_service"],
      confidence: 0.95,
      terminology: {
        customer: "Müşteri",
        workOrder: "Servis Talebi",
        catalogItem: "Servis Malzemesi",
        quote: "Servis Teklifi",
      },
      enabledModules: [
        "customers",
        "quotes",
        "work_orders",
        "inventory",
        "finance",
        "tracking_link",
      ],
      navigation: [
        { key: "dashboard", label: "Özet Panel", module: "core" },
        { key: "customers", label: "Müşteriler", module: "customers" },
        { key: "work_orders", label: "Servis Talepleri", module: "work_orders" },
        { key: "quotes", label: "Teklifler", module: "quotes" },
        { key: "inventory", label: "Malzeme Çantası", module: "inventory" },
        { key: "finance", label: "Tahsilatlar", module: "finance" },
      ],
      workflowStages: [
        { key: "requested", label: "Talep Alındı", order: 1, isTerminal: false, triggersStockDeduction: false },
        { key: "assigned", label: "Ekip Atandı", order: 2, isTerminal: false, triggersStockDeduction: false },
        { key: "in_progress", label: "Adreste İşlemde", order: 3, isTerminal: false, triggersStockDeduction: true },
        { key: "completed", label: "Tamamlandı", order: 4, isTerminal: true, triggersStockDeduction: false },
      ],
      customFields: {
        work_orders: [
          {
            key: "service_category",
            label: "Hizmet Türü",
            type: "select",
            required: true,
            options: ["Kombi Bakım/Arıza", "Tesisat / Kaçak", "Elektrik Arıza", "Klima Montaj/Bakım"],
          },
          {
            key: "service_address",
            label: "Servis Adresi",
            type: "textarea",
            required: true,
          },
          {
            key: "warranty_months",
            label: "Garanti Süresi (Ay)",
            type: "number",
            required: false,
          },
        ],
        customers: [],
      },
      dashboardWidgets: [
        { key: "stage_count", label: "Atanan Talepler", config: { stageKey: "assigned" } },
        { key: "upcoming_due", label: "Bugünkü Randevular", config: { days: 1 } },
        { key: "monthly_collections", label: "Aylık Tahsilat", config: {} },
        { key: "low_stock_count", label: "Kritik Malzeme", config: {} },
      ],
      inventoryMode: "technician_bag",
    },
  },
};

export function getPilotTemplates(): SectorTemplateMeta[] {
  return Object.values(RAW_TEMPLATES);
}

export function getTemplateByKey(
  key: string
): SectorTemplateMeta | undefined {
  return RAW_TEMPLATES[key as PilotSectorKey];
}

export function getValidatedTemplateBlueprint(
  key: PilotSectorKey
): WorkspaceBlueprint {
  return workspaceBlueprintSchema.parse(RAW_TEMPLATES[key].blueprint);
}
