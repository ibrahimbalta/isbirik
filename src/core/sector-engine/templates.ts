import { z } from "zod";
import {
  WorkspaceBlueprint,
  workspaceBlueprintSchema,
} from "./blueprint.schema";

export type PilotSectorKey =
  | "furniture_manufacturing"
  | "stove_manufacturing"
  | "pvc_glass_balcony"
  | "printing_signage"
  | "textile_atelier"
  | "marble_stone_workshop"
  | "cnc_laser_machining"
  | "aluminum_railings_shutter"
  | "upholstery_curtain_workshop"
  | "wedding_dress_tailor"
  | "automotive_service"
  | "field_technical_service"
  | "electronics_repair"
  | "carpet_cleaning_service"
  | "auto_detailing_wrapping"
  | "elevator_maintenance"
  | "security_camera_alarm"
  | "pest_control_cleaning"
  | "electrical_contracting"
  | "construction_renovation"
  | "solar_energy_epc"
  | "landscaping_pool"
  | "dental_lab_prosthetics"
  | "photography_production";

export type SectorCategory =
  | "İmalat & Atölye"
  | "Servis & Saha"
  | "İnşaat & Taahhüt"
  | "Özel Hizmet & Sağlık";

export interface SectorTemplateMeta {
  key: PilotSectorKey;
  category: SectorCategory;
  title: string;
  shortDesc: string;
  samplePrompt: string;
  blueprint: z.input<typeof workspaceBlueprintSchema>;
}

const RAW_TEMPLATES: Record<PilotSectorKey, SectorTemplateMeta> = {
  furniture_manufacturing: {
    key: "furniture_manufacturing",
    category: "İmalat & Atölye",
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
      enabledModules: ["customers", "quotes", "work_orders", "inventory", "finance", "tracking_link"],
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
          { key: "dimensions", label: "Ölçü (En×Boy×Derinlik)", type: "text", required: true, placeholder: "Örn. 420×240×60 cm" },
          { key: "material_code", label: "Plaka / Renk Kodu", type: "text", required: false, placeholder: "Örn. Lake Beyaz / Antrasit MDF" },
          { key: "install_address", label: "Montaj Adresi", type: "textarea", required: false },
        ],
        customers: [],
      },
      customEntities: [
        {
          key: "measurements",
          label: "Ölçü & Keşif Kartları",
          singularLabel: "Ölçü Kartı",
          description: "Müşteri mekan ölçüleri, plaka ve aksesuar tercihleri",
          fields: [
            { key: "room_type", label: "Oda / Alan", type: "select", required: true, options: ["Mutfak", "Yatak Odası", "Salon", "Banyo", "Antre"] },
            { key: "width_cm", label: "Genişlik (cm)", type: "number", required: true },
            { key: "height_cm", label: "Yükseklik (cm)", type: "number", required: true },
            { key: "color_code", label: "Plaka / Kapak Kodu", type: "text", required: false },
          ],
        },
      ],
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
    category: "İmalat & Atölye",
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
      enabledModules: ["customers", "quotes", "work_orders", "inventory", "finance", "tracking_link"],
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
          { key: "stove_model", label: "Soba Modeli", type: "text", required: true, placeholder: "Örn. Kuzine Pro 90 / Pelet X200" },
          { key: "fuel_type", label: "Yakıt Tipi", type: "select", required: true, options: ["Odun", "Pelet", "Kömür", "Katı Yakıt / Çoklu"] },
          { key: "sheet_thickness", label: "Sac Kalınlığı (mm)", type: "text", required: false, placeholder: "Örn. 3mm DKP Sac" },
          { key: "batch_serial", label: "Parti / Seri No", type: "text", required: false, placeholder: "Örn. #KP-240" },
        ],
        customers: [{ key: "dealer_region", label: "Bayi Bölgesi / İl", type: "text", required: false }],
      },
      customEntities: [
        {
          key: "stove_models",
          label: "Soba Modelleri",
          singularLabel: "Soba Modeli",
          description: "Üretilen soba modelleri, teknik özellikler ve standart maliyetler",
          fields: [
            { key: "fuel", label: "Yakıt Tipi", type: "select", required: true, options: ["Odun", "Pelet", "Kömür", "Çoklu Yakıt"] },
            { key: "sheet_mm", label: "Sac Kalınlığı (mm)", type: "text", required: true },
            { key: "flue_cm", label: "Baca Çapı (cm)", type: "number", required: false },
            { key: "kw_power", label: "Isıtma Gücü (kW)", type: "number", required: false },
          ],
        },
      ],
      dashboardWidgets: [
        { key: "stage_count", label: "Üretimdeki Partiler", config: { stageKey: "laser_weld" } },
        { key: "stage_count", label: "Sevkiyat Hazır", config: { stageKey: "quality_ready" } },
        { key: "monthly_collections", label: "Aylık Tahsilat", config: {} },
        { key: "low_stock_count", label: "Kritik Hammadde", config: {} },
      ],
      inventoryMode: "recipe_bom",
    },
  },

  pvc_glass_balcony: {
    key: "pvc_glass_balcony",
    category: "İmalat & Atölye",
    title: "Pimapen, Cam Balkon & Alüminyum",
    shortDesc: "Keşif ölçüsü, profil serisi, cam tipi, imalat ve montaj takibi",
    samplePrompt: "PVC doğrama, ısıcamlı cam balkon ve alüminyum korkuluk imalatı ve montajı yapıyoruz.",
    blueprint: {
      schemaVersion: "1.0",
      sectorKey: "pvc_glass_balcony",
      displayName: "Pimapen & Cam Balkon İmalatı",
      businessModel: ["custom_manufacturing", "installation", "sales"],
      confidence: 0.96,
      terminology: {
        customer: "Müşteri",
        workOrder: "Doğrama İmalat Emri",
        catalogItem: "Profil & Cam Stoğu",
        quote: "Keşif Teklifi",
      },
      enabledModules: ["customers", "quotes", "work_orders", "inventory", "finance", "tracking_link"],
      navigation: [
        { key: "dashboard", label: "Özet Panel", module: "core" },
        { key: "customers", label: "Müşteriler", module: "customers" },
        { key: "quotes", label: "Keşif & Teklifler", module: "quotes" },
        { key: "work_orders", label: "İmalat & Montaj", module: "work_orders" },
        { key: "inventory", label: "Profil & Cam Stok", module: "inventory" },
        { key: "finance", label: "Tahsilat & Cari", module: "finance" },
      ],
      workflowStages: [
        { key: "survey", label: "Keşif & Ölçü", order: 1, isTerminal: false, triggersStockDeduction: false },
        { key: "glass_order", label: "Cam & Profil Hazırlık", order: 2, isTerminal: false, triggersStockDeduction: true },
        { key: "fabrication", label: "Atölye İmalat", order: 3, isTerminal: false, triggersStockDeduction: false },
        { key: "installation", label: "Adreste Montaj", order: 4, isTerminal: false, triggersStockDeduction: false },
        { key: "completed", label: "Teslim Edildi", order: 5, isTerminal: true, triggersStockDeduction: false },
      ],
      customFields: {
        work_orders: [
          { key: "system_type", label: "Sistem Tipi", type: "select", required: true, options: ["Isıcamlı Cam Balkon", "PVC Pencere/Kapı", "Sürme Alüminyum", "Sineklik / Panjur"] },
          { key: "profile_color", label: "Profil Serisi / Renk", type: "text", required: true, placeholder: "Örn. Antrasit Gri 70mm" },
          { key: "area_m2", label: "Toplam Alan (m²)", type: "number", required: false },
          { key: "floor_address", label: "Kat / Montaj Adresi", type: "textarea", required: false },
        ],
        customers: [],
      },
      dashboardWidgets: [
        { key: "stage_count", label: "İmalattaki İşler", config: { stageKey: "fabrication" } },
        { key: "stage_count", label: "Montaj Bekleyen", config: { stageKey: "installation" } },
        { key: "open_quotes_total", label: "Açık Teklifler", config: {} },
        { key: "low_stock_count", label: "Kritik Profil Stoğu", config: {} },
      ],
      inventoryMode: "custom_material_list",
    },
  },

  printing_signage: {
    key: "printing_signage",
    category: "İmalat & Atölye",
    title: "Matbaa, Tabela & Reklam Atölyesi",
    shortDesc: "Tasarım onayı, dijital baskı, CNC/lazer kesim ve tabela montajı",
    samplePrompt: "Işıklı tabela, kutu harf, araç giydirme ve dijital baskı üretimi yapıyoruz.",
    blueprint: {
      schemaVersion: "1.0",
      sectorKey: "printing_signage",
      displayName: "Matbaa & Reklam Üretimi",
      businessModel: ["custom_manufacturing", "sales", "installation"],
      confidence: 0.96,
      terminology: {
        customer: "Müşteri / Ajans",
        workOrder: "Üretim İş Emri",
        catalogItem: "Folyo & Malzeme",
        quote: "Baskı Teklifi",
      },
      enabledModules: ["customers", "quotes", "work_orders", "inventory", "finance", "tracking_link"],
      navigation: [
        { key: "dashboard", label: "Özet Panel", module: "core" },
        { key: "customers", label: "Müşteriler", module: "customers" },
        { key: "quotes", label: "Teklifler", module: "quotes" },
        { key: "work_orders", label: "Baskı & Üretim", module: "work_orders" },
        { key: "inventory", label: "Malzeme Stoğu", module: "inventory" },
        { key: "finance", label: "Tahsilat & Cari", module: "finance" },
      ],
      workflowStages: [
        { key: "design", label: "Grafik & Tasarım", order: 1, isTerminal: false, triggersStockDeduction: false },
        { key: "proof_approved", label: "Onay Alındı", order: 2, isTerminal: false, triggersStockDeduction: false },
        { key: "printing_cnc", label: "Baskı / CNC Kesim", order: 3, isTerminal: false, triggersStockDeduction: true },
        { key: "mounting", label: "Montaj / Paket", order: 4, isTerminal: false, triggersStockDeduction: false },
        { key: "delivered", label: "Teslim Edildi", order: 5, isTerminal: true, triggersStockDeduction: false },
      ],
      customFields: {
        work_orders: [
          { key: "job_type", label: "İş Türü", type: "select", required: true, options: ["Işıklı Kutu Harf", "Dijital Baskı / Folyo", "Araç Giydirme", "Katalog / Broşür", "Promosyon"] },
          { key: "print_size", label: "Ebat / Ölçü", type: "text", required: true, placeholder: "Örn. 300×80 cm" },
          { key: "quantity_pcs", label: "Baskı Adedi", type: "number", required: false },
        ],
        customers: [],
      },
      dashboardWidgets: [
        { key: "stage_count", label: "Baskı / CNC’deki İşler", config: { stageKey: "printing_cnc" } },
        { key: "stage_count", label: "Tasarım Onayı Bekleyen", config: { stageKey: "design" } },
        { key: "monthly_collections", label: "Aylık Tahsilat", config: {} },
        { key: "low_stock_count", label: "Kritik Folyo/Malzeme", config: {} },
      ],
      inventoryMode: "custom_material_list",
    },
  },

  textile_atelier: {
    key: "textile_atelier",
    category: "İmalat & Atölye",
    title: "Tekstil, Konfeksiyon & Dikim Atölyesi",
    shortDesc: "Numune, kalıp, kumaş kesim, fason dikim, ütü-paket ve sevkiyat",
    samplePrompt: "Fason konfeksiyon ve özel seri tekstil dikim atölyesi işletiyoruz; kumaş, kesim ve dikim aşamalarını takip ediyoruz.",
    blueprint: {
      schemaVersion: "1.0",
      sectorKey: "textile_atelier",
      displayName: "Tekstil & Konfeksiyon Atölyesi",
      businessModel: ["series_manufacturing", "custom_manufacturing"],
      confidence: 0.95,
      terminology: {
        customer: "Marka / Müşteri",
        workOrder: "Model Üretim Emri",
        catalogItem: "Kumaş & Aksesuar",
        quote: "Fason Teklifi",
      },
      enabledModules: ["customers", "quotes", "work_orders", "inventory", "finance", "tracking_link"],
      navigation: [
        { key: "dashboard", label: "Özet Panel", module: "core" },
        { key: "customers", label: "Markalar & Müşteriler", module: "customers" },
        { key: "quotes", label: "Teklifler", module: "quotes" },
        { key: "work_orders", label: "Üretim Bandı", module: "work_orders" },
        { key: "inventory", label: "Kumaş & Aksesuar", module: "inventory" },
        { key: "finance", label: "Cari & Tahsilat", module: "finance" },
      ],
      workflowStages: [
        { key: "sample", label: "Numune & Kalıp", order: 1, isTerminal: false, triggersStockDeduction: false },
        { key: "fabric_cut", label: "Kumaş Kesim", order: 2, isTerminal: false, triggersStockDeduction: true },
        { key: "sewing", label: "Dikim Bandı", order: 3, isTerminal: false, triggersStockDeduction: false },
        { key: "iron_pack", label: "Ütü, Kalite & Paket", order: 4, isTerminal: false, triggersStockDeduction: false },
        { key: "shipped", label: "Sevk Edildi", order: 5, isTerminal: true, triggersStockDeduction: false },
      ],
      customFields: {
        work_orders: [
          { key: "model_code", label: "Model Kodu", type: "text", required: true, placeholder: "Örn. MDL-2026-04" },
          { key: "fabric_type", label: "Kumaş Türü", type: "text", required: true, placeholder: "Örn. 3 İplik Pamuk" },
          { key: "size_range", label: "Beden Dağılımı", type: "text", required: false, placeholder: "Örn. S-M-L-XL (200 adet)" },
        ],
        customers: [],
      },
      dashboardWidgets: [
        { key: "stage_count", label: "Dikim Bandındaki Modeller", config: { stageKey: "sewing" } },
        { key: "stage_count", label: "Paket & Sevk Hazır", config: { stageKey: "iron_pack" } },
        { key: "monthly_collections", label: "Aylık Tahsilat", config: {} },
        { key: "low_stock_count", label: "Kritik Kumaş/Aksesuar", config: {} },
      ],
      inventoryMode: "recipe_bom",
    },
  },

  marble_stone_workshop: {
    key: "marble_stone_workshop",
    category: "İmalat & Atölye",
    title: "Mermer, Granit & Mutfak Tezgahı",
    shortDesc: "Şablon ölçüsü, plaka seçimi, CNC kesim/cila ve montaj takibi",
    samplePrompt: "Kuvars, porselen ve granit mutfak tezgahı ile mermer basamak kesim ve montajı yapıyoruz.",
    blueprint: {
      schemaVersion: "1.0",
      sectorKey: "marble_stone_workshop",
      displayName: "Mermer & Tezgah Atölyesi",
      businessModel: ["custom_manufacturing", "installation", "sales"],
      confidence: 0.96,
      terminology: {
        customer: "Müşteri / Mimar",
        workOrder: "Tezgah İş Emri",
        catalogItem: "Plaka & Taş Stoğu",
        quote: "Metraj Teklifi",
      },
      enabledModules: ["customers", "quotes", "work_orders", "inventory", "finance", "tracking_link"],
      navigation: [
        { key: "dashboard", label: "Özet Panel", module: "core" },
        { key: "customers", label: "Müşteriler & Mimarlar", module: "customers" },
        { key: "quotes", label: "Metraj Teklifleri", module: "quotes" },
        { key: "work_orders", label: "Kesim & Montaj", module: "work_orders" },
        { key: "inventory", label: "Plaka Stoğu", module: "inventory" },
        { key: "finance", label: "Tahsilat & Cari", module: "finance" },
      ],
      workflowStages: [
        { key: "template", label: "Şablon & Ölçü", order: 1, isTerminal: false, triggersStockDeduction: false },
        { key: "cnc_polish", label: "Kesim & Cila", order: 2, isTerminal: false, triggersStockDeduction: true },
        { key: "installation", label: "Adreste Montaj", order: 3, isTerminal: false, triggersStockDeduction: false },
        { key: "delivered", label: "Teslim Edildi", order: 4, isTerminal: true, triggersStockDeduction: false },
      ],
      customFields: {
        work_orders: [
          { key: "stone_type", label: "Taş / Plaka Türü", type: "select", required: true, options: ["Kuvars (Çimstone/Belenco)", "Porselen Tezgah", "Granit", "Doğal Mermer"] },
          { key: "running_meters", label: "Metretül (mt)", type: "number", required: true },
          { key: "sink_cutout", label: "Evye / Ocak Kesimi", type: "text", required: false, placeholder: "Örn. Tezgah altı evye" },
        ],
        customers: [],
      },
      dashboardWidgets: [
        { key: "stage_count", label: "Kesim & Ciladaki İşler", config: { stageKey: "cnc_polish" } },
        { key: "stage_count", label: "Montaj Bekleyen", config: { stageKey: "installation" } },
        { key: "open_quotes_total", label: "Açık Teklifler", config: {} },
        { key: "low_stock_count", label: "Kritik Plaka Stoğu", config: {} },
      ],
      inventoryMode: "custom_material_list",
    },
  },

  automotive_service: {
    key: "automotive_service",
    category: "Servis & Saha",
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
      enabledModules: ["customers", "quotes", "work_orders", "inventory", "finance", "tracking_link"],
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
          { key: "plate_number", label: "Plaka", type: "text", required: true, placeholder: "Örn. 34 KLM 482" },
          { key: "vehicle_model", label: "Marka / Model", type: "text", required: true, placeholder: "Örn. VW Passat 1.6 TDI" },
          { key: "mileage_km", label: "Kilometre (km)", type: "number", required: false },
          { key: "fault_summary", label: "Şikayet / Arıza Özeti", type: "textarea", required: false },
        ],
        customers: [],
      },
      customEntities: [
        {
          key: "vehicles",
          label: "Araçlar (Plaka)",
          singularLabel: "Araç",
          description: "Servise gelen araçların plaka, şase, kilometre ve muayene kayıtları",
          fields: [
            { key: "plate", label: "Plaka", type: "text", required: true },
            { key: "brand_model", label: "Marka / Model", type: "text", required: true },
            { key: "vin_no", label: "Şase No (VIN)", type: "text", required: false },
            { key: "last_km", label: "Son Kilometre", type: "number", required: false },
          ],
        },
      ],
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
    category: "Servis & Saha",
    title: "Saha & Teknik Servis (Kombi / Klima / Tesisat)",
    shortDesc: "Kombi, klima, beyaz eşya ve tesisat servisleri için randevu ve ekip takibi",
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
      enabledModules: ["customers", "quotes", "work_orders", "inventory", "finance", "tracking_link"],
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
          { key: "service_category", label: "Hizmet Türü", type: "select", required: true, options: ["Kombi Bakım/Arıza", "Tesisat / Kaçak", "Klima Montaj/Bakım", "Beyaz Eşya Servisi"] },
          { key: "service_address", label: "Servis Adresi", type: "textarea", required: true },
          { key: "warranty_months", label: "Garanti Süresi (Ay)", type: "number", required: false },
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

  electronics_repair: {
    key: "electronics_repair",
    category: "Servis & Saha",
    title: "Bilgisayar, Telefon & Elektronik Tamir",
    shortDesc: "Cihaz kabul, IMEI/seri no, arıza tespiti, yedek parça ve teslim",
    samplePrompt: "Telefon, laptop ve elektronik kart tamiri yapıyoruz; cihaz kabul fişi ve parça takibi tutuyoruz.",
    blueprint: {
      schemaVersion: "1.0",
      sectorKey: "electronics_repair",
      displayName: "Elektronik & Cihaz Tamir Servisi",
      businessModel: ["repair_service", "sales"],
      confidence: 0.96,
      terminology: {
        customer: "Müşteri",
        workOrder: "Tamir Kaydı",
        catalogItem: "Yedek Parça / Aksesuar",
        quote: "Onarım Teklifi",
      },
      enabledModules: ["customers", "quotes", "work_orders", "inventory", "finance", "tracking_link"],
      navigation: [
        { key: "dashboard", label: "Özet Panel", module: "core" },
        { key: "customers", label: "Müşteriler", module: "customers" },
        { key: "work_orders", label: "Tamir Kayıtları", module: "work_orders" },
        { key: "quotes", label: "Onarım Teklifleri", module: "quotes" },
        { key: "inventory", label: "Parça Stoğu", module: "inventory" },
        { key: "finance", label: "Kasa & Tahsilat", module: "finance" },
      ],
      workflowStages: [
        { key: "received", label: "Cihaz Kabul", order: 1, isTerminal: false, triggersStockDeduction: false },
        { key: "diagnostics", label: "Arıza Tespiti", order: 2, isTerminal: false, triggersStockDeduction: false },
        { key: "repairing", label: "Onarımda", order: 3, isTerminal: false, triggersStockDeduction: true },
        { key: "ready_pickup", label: "Teslime Hazır", order: 4, isTerminal: false, triggersStockDeduction: false },
        { key: "delivered", label: "Teslim Edildi", order: 5, isTerminal: true, triggersStockDeduction: false },
      ],
      customFields: {
        work_orders: [
          { key: "device_type", label: "Cihaz Türü", type: "select", required: true, options: ["Cep Telefonu", "Laptop / Bilgisayar", "Tablet", "Elektronik Kart / Diğer"] },
          { key: "brand_model", label: "Marka & Model", type: "text", required: true, placeholder: "Örn. iPhone 14 Pro / Lenovo ThinkPad" },
          { key: "serial_imei", label: "Seri No / IMEI", type: "text", required: false },
          { key: "fault_desc", label: "Arıza Açıklaması", type: "textarea", required: false },
        ],
        customers: [],
      },
      dashboardWidgets: [
        { key: "stage_count", label: "Onarımdaki Cihazlar", config: { stageKey: "repairing" } },
        { key: "stage_count", label: "Teslime Hazır", config: { stageKey: "ready_pickup" } },
        { key: "monthly_collections", label: "Aylık Kasa", config: {} },
        { key: "low_stock_count", label: "Kritik Parça", config: {} },
      ],
      inventoryMode: "parts_consumption",
    },
  },

  carpet_cleaning_service: {
    key: "carpet_cleaning_service",
    category: "Servis & Saha",
    title: "Halı & Koltuk Yıkama Servisi",
    shortDesc: "Adresten alım, m² ölçümü, yıkama/kurutma aşamaları ve dağıtım",
    samplePrompt: "Halı, stor perde ve yerinde koltuk yıkama servisi işletiyoruz; adresten alım ve dağıtım takip ediyoruz.",
    blueprint: {
      schemaVersion: "1.0",
      sectorKey: "carpet_cleaning_service",
      displayName: "Halı & Koltuk Yıkama",
      businessModel: ["field_service", "sales"],
      confidence: 0.95,
      terminology: {
        customer: "Müşteri",
        workOrder: "Yıkama Siparişi",
        catalogItem: "Hizmet / Deterjan",
        quote: "Fiyat Teklifi",
      },
      enabledModules: ["customers", "quotes", "work_orders", "inventory", "finance", "tracking_link"],
      navigation: [
        { key: "dashboard", label: "Özet Panel", module: "core" },
        { key: "customers", label: "Müşteriler", module: "customers" },
        { key: "work_orders", label: "Yıkama & Dağıtım", module: "work_orders" },
        { key: "inventory", label: "Hizmet & Sarf", module: "inventory" },
        { key: "finance", label: "Tahsilat & Kasa", module: "finance" },
      ],
      workflowStages: [
        { key: "pickup", label: "Adresten Alınacak", order: 1, isTerminal: false, triggersStockDeduction: false },
        { key: "washing", label: "Yıkama & Leke", order: 2, isTerminal: false, triggersStockDeduction: true },
        { key: "drying_pack", label: "Kurutma & Paket", order: 3, isTerminal: false, triggersStockDeduction: false },
        { key: "out_delivery", label: "Dağıtımda", order: 4, isTerminal: false, triggersStockDeduction: false },
        { key: "delivered", label: "Teslim Edildi", order: 5, isTerminal: true, triggersStockDeduction: false },
      ],
      customFields: {
        work_orders: [
          { key: "carpet_count", label: "Parça / Halı Adedi", type: "number", required: true },
          { key: "total_m2", label: "Toplam m²", type: "number", required: false },
          { key: "pickup_address", label: "Alım / Teslim Adresi", type: "textarea", required: true },
        ],
        customers: [],
      },
      dashboardWidgets: [
        { key: "stage_count", label: "Alım Bekleyen", config: { stageKey: "pickup" } },
        { key: "stage_count", label: "Dağıtımdaki Sipariş", config: { stageKey: "out_delivery" } },
        { key: "monthly_collections", label: "Aylık Tahsilat", config: {} },
        { key: "low_stock_count", label: "Kritik Sarf Stoğu", config: {} },
      ],
      inventoryMode: "technician_bag",
    },
  },

  electrical_contracting: {
    key: "electrical_contracting",
    category: "İnşaat & Taahhüt",
    title: "Elektrik Taahhüt & Pano Montaj",
    shortDesc: "Keşif, proje, elektrik malzeme stoğu, saha uygulama ve devreye alma",
    samplePrompt: "Bina ve fabrika elektrik tesisatı, pano montajı ve aydınlatma taahhüt işleri yapıyoruz.",
    blueprint: {
      schemaVersion: "1.0",
      sectorKey: "electrical_contracting",
      displayName: "Elektrik Taahhüt & Proje",
      businessModel: ["field_service", "installation", "sales"],
      confidence: 0.96,
      terminology: {
        customer: "Müşteri / Şantiye",
        workOrder: "Taahhüt İş Emri",
        catalogItem: "Elektrik Malzemesi",
        quote: "Keşif Teklifi",
      },
      enabledModules: ["customers", "quotes", "work_orders", "inventory", "finance", "tracking_link"],
      navigation: [
        { key: "dashboard", label: "Özet Panel", module: "core" },
        { key: "customers", label: "Müşteriler & Şantiyeler", module: "customers" },
        { key: "quotes", label: "Keşif Teklifleri", module: "quotes" },
        { key: "work_orders", label: "Saha & Pano İşleri", module: "work_orders" },
        { key: "inventory", label: "Kablo & Malzeme", module: "inventory" },
        { key: "finance", label: "Hakediş & Tahsilat", module: "finance" },
      ],
      workflowStages: [
        { key: "survey", label: "Keşif & Proje", order: 1, isTerminal: false, triggersStockDeduction: false },
        { key: "materials", label: "Malzeme Hazırlık", order: 2, isTerminal: false, triggersStockDeduction: true },
        { key: "execution", label: "Sahada Uygulama", order: 3, isTerminal: false, triggersStockDeduction: false },
        { key: "testing", label: "Test & Devreye Alma", order: 4, isTerminal: false, triggersStockDeduction: false },
        { key: "handed_over", label: "Teslim Edildi", order: 5, isTerminal: true, triggersStockDeduction: false },
      ],
      customFields: {
        work_orders: [
          { key: "project_scope", label: "İş Kapsamı", type: "select", required: true, options: ["Daire/Bina Tesisatı", "Fabrika / Pano Montaj", "Aydınlatma / Güneş Enerjisi", "Arıza / Bakım"] },
          { key: "site_location", label: "Şantiye / Adres", type: "textarea", required: true },
        ],
        customers: [],
      },
      dashboardWidgets: [
        { key: "stage_count", label: "Devam Eden Sahalar", config: { stageKey: "execution" } },
        { key: "open_quotes_total", label: "Açık Teklifler", config: {} },
        { key: "monthly_collections", label: "Aylık Hakediş", config: {} },
        { key: "low_stock_count", label: "Kritik Malzeme", config: {} },
      ],
      inventoryMode: "custom_material_list",
    },
  },

  construction_renovation: {
    key: "construction_renovation",
    category: "İnşaat & Taahhüt",
    title: "İnşaat, Tadilat & Dekorasyon",
    shortDesc: "Metraj keşfi, anahtar teslim tadilat, taşeron/ekip ve hakediş takibi",
    samplePrompt: "Anahtar teslim ev, ofis ve mağaza tadilatı, boya, seramik ve iç mimari uygulama yapıyoruz.",
    blueprint: {
      schemaVersion: "1.0",
      sectorKey: "construction_renovation",
      displayName: "İnşaat & Tadilat Yönetimi",
      businessModel: ["field_service", "installation", "custom_manufacturing"],
      confidence: 0.96,
      terminology: {
        customer: "Müşteri / İşveren",
        workOrder: "Tadilat / Proje",
        catalogItem: "Yapı Malzemesi",
        quote: "Metraj Teklifi",
      },
      enabledModules: ["customers", "quotes", "work_orders", "inventory", "finance", "tracking_link"],
      navigation: [
        { key: "dashboard", label: "Özet Panel", module: "core" },
        { key: "customers", label: "Müşteriler", module: "customers" },
        { key: "quotes", label: "Keşif & Metraj", module: "quotes" },
        { key: "work_orders", label: "Aktif Şantiyeler", module: "work_orders" },
        { key: "inventory", label: "Yapı Malzemeleri", module: "inventory" },
        { key: "finance", label: "Hakediş & Giderler", module: "finance" },
      ],
      workflowStages: [
        { key: "survey", label: "Keşif & Metraj", order: 1, isTerminal: false, triggersStockDeduction: false },
        { key: "rough_work", label: "Kaba İşçilik & Tesisat", order: 2, isTerminal: false, triggersStockDeduction: true },
        { key: "finishing", label: "İnce İşçilik & Boya", order: 3, isTerminal: false, triggersStockDeduction: false },
        { key: "inspection", label: "Son Kontrol", order: 4, isTerminal: false, triggersStockDeduction: false },
        { key: "completed", label: "Anahtar Teslim", order: 5, isTerminal: true, triggersStockDeduction: false },
      ],
      customFields: {
        work_orders: [
          { key: "project_type", label: "Proje Türü", type: "select", required: true, options: ["Komple Daire Tadilatı", "Ofis / Mağaza Dekorasyon", "Mutfak / Banyo Yenileme", "Dış Cephe / Mantolama"] },
          { key: "area_sqm", label: "Alan (m²)", type: "number", required: false },
          { key: "site_address", label: "Proje Adresi", type: "textarea", required: true },
        ],
        customers: [],
      },
      dashboardWidgets: [
        { key: "stage_count", label: "Kaba / İnce Şantiyeler", config: { stageKey: "finishing" } },
        { key: "open_quotes_total", label: "Açık Metraj Teklifleri", config: {} },
        { key: "monthly_collections", label: "Aylık Hakediş", config: {} },
        { key: "low_stock_count", label: "Kritik Malzeme", config: {} },
      ],
      inventoryMode: "custom_material_list",
    },
  },

  cnc_laser_machining: {
    key: "cnc_laser_machining",
    category: "İmalat & Atölye",
    title: "CNC, Lazer Kesim & Torna",
    shortDesc: "DXF/parça çizimi, sac kalınlığı, fason kesim, büküm ve sevkiyat",
    samplePrompt:
      "Fiber lazer kesim, abkant büküm ve CNC torna fason imalatı yapıyoruz; sac kalınlığı ve parça adedi takip ediyoruz.",
    blueprint: {
      schemaVersion: "1.0",
      sectorKey: "cnc_laser_machining",
      displayName: "CNC, Lazer Kesim & Torna Atölyesi",
      businessModel: ["series_manufacturing", "wholesale_dealer"],
      confidence: 0.96,
      terminology: {
        customer: "Firma / Müşteri",
        workOrder: "Fason İş Emri",
        catalogItem: "Sac & Hammadde",
        quote: "Kesim Teklifi",
      },
      enabledModules: ["customers", "quotes", "work_orders", "inventory", "finance", "tracking_link"],
      navigation: [
        { key: "dashboard", label: "Özet Panel", module: "core" },
        { key: "customers", label: "Firmalar", module: "customers" },
        { key: "quotes", label: "Kesim Teklifleri", module: "quotes" },
        { key: "work_orders", label: "Tezgah & Kesim", module: "work_orders" },
        { key: "inventory", label: "Sac & Çubuk Stoğu", module: "inventory" },
        { key: "finance", label: "Cari & Tahsilat", module: "finance" },
      ],
      workflowStages: [
        { key: "drawing_received", label: "Çizim / DXF Alındı", order: 1, isTerminal: false, triggersStockDeduction: false },
        { key: "cutting", label: "Lazer / CNC Kesimde", order: 2, isTerminal: false, triggersStockDeduction: true },
        { key: "bending", label: "Abkant Büküm / Kaynak", order: 3, isTerminal: false, triggersStockDeduction: false },
        { key: "qc_pack", label: "Ölçüm & Paketleme", order: 4, isTerminal: false, triggersStockDeduction: false },
        { key: "shipped", label: "Sevk Edildi", order: 5, isTerminal: true, triggersStockDeduction: false },
      ],
      customFields: {
        work_orders: [
          { key: "material_grade", label: "Malzeme Cinsi", type: "select", required: true, options: ["DKP Sac", "Siyah Sac", "Paslanmaz 304", "Alüminyum", "Pirinç / Çelik"] },
          { key: "thickness_mm", label: "Kalınlık (mm)", type: "number", required: true },
          { key: "part_qty", label: "Parça Adedi", type: "number", required: true },
          { key: "drawing_ref", label: "Çizim / DXF Kodu", type: "text", required: false },
        ],
        customers: [],
      },
      customEntities: [
        {
          key: "machines",
          label: "Tezgah & Makine Parkı",
          singularLabel: "Tezgah",
          description: "CNC, lazer ve abkant makinelerinin bakım ve çalışma kayıtları",
          fields: [
            { key: "machine_type", label: "Makine Tipi", type: "select", required: true, options: ["Fiber Lazer", "CNC Torna", "CNC Dik İşlem", "Abkant Pres"] },
            { key: "power_kw", label: "Güç / Kapasite", type: "text", required: false },
            { key: "operator", label: "Sorumlu Operatör", type: "text", required: false },
          ],
        },
      ],
      dashboardWidgets: [
        { key: "stage_count", label: "Kesimdeki İşler", config: { stageKey: "cutting" } },
        { key: "open_quotes_total", label: "Bekleyen Teklifler", config: {} },
        { key: "low_stock_count", label: "Kritik Sac Stoğu", config: {} },
        { key: "monthly_collections", label: "Aylık Tahsilat", config: {} },
      ],
      inventoryMode: "recipe_bom",
    },
  },

  aluminum_railings_shutter: {
    key: "aluminum_railings_shutter",
    category: "İmalat & Atölye",
    title: "Alüminyum, Kepenk & Pergola",
    shortDesc: "Otomatik kepenk, alüminyum korkuluk, bioklimatik pergola ve motor montajı",
    samplePrompt:
      "Otomatik kepenk, alüminyum doğrama, küpeşte ve bioklimatik pergola imalat ve montajı yapıyoruz.",
    blueprint: {
      schemaVersion: "1.0",
      sectorKey: "aluminum_railings_shutter",
      displayName: "Alüminyum, Kepenk & Pergola Sistemleri",
      businessModel: ["custom_manufacturing", "installation"],
      confidence: 0.96,
      terminology: {
        customer: "Müşteri",
        workOrder: "Sistem Siparişi",
        catalogItem: "Profil & Motor",
        quote: "Keşif Teklifi",
      },
      enabledModules: ["customers", "quotes", "work_orders", "inventory", "finance", "tracking_link"],
      navigation: [
        { key: "dashboard", label: "Özet Panel", module: "core" },
        { key: "customers", label: "Müşteriler", module: "customers" },
        { key: "quotes", label: "Keşif & Teklifler", module: "quotes" },
        { key: "work_orders", label: "İmalat & Montaj", module: "work_orders" },
        { key: "inventory", label: "Profil & Motor Stoğu", module: "inventory" },
        { key: "finance", label: "Tahsilat & Cari", module: "finance" },
      ],
      workflowStages: [
        { key: "survey", label: "Keşif & Ölçü", order: 1, isTerminal: false, triggersStockDeduction: false },
        { key: "profile_prep", label: "Profil Kesim & Boya", order: 2, isTerminal: false, triggersStockDeduction: true },
        { key: "motor_test", label: "Motor & Kumanda Testi", order: 3, isTerminal: false, triggersStockDeduction: false },
        { key: "site_install", label: "Saha Montajı", order: 4, isTerminal: false, triggersStockDeduction: false },
        { key: "completed", label: "Teslim Edildi", order: 5, isTerminal: true, triggersStockDeduction: false },
      ],
      customFields: {
        work_orders: [
          { key: "system_type", label: "Sistem Türü", type: "select", required: true, options: ["Otomatik Kepenk", "Bioklimatik Pergola", "Alüminyum Korkuluk", "Giyotin Cam", "Seksiyonel Kapı"] },
          { key: "dimensions", label: "Ölçü (En × Yükseklik)", type: "text", required: true },
          { key: "ral_color", label: "RAL Renk Kodu", type: "text", required: false, placeholder: "Örn. RAL 7016 Antrasit" },
          { key: "motor_brand", label: "Motor / Kumanda Markası", type: "text", required: false },
        ],
        customers: [],
      },
      dashboardWidgets: [
        { key: "stage_count", label: "Montaj Bekleyen", config: { stageKey: "site_install" } },
        { key: "open_quotes_total", label: "Açık Teklifler", config: {} },
        { key: "low_stock_count", label: "Kritik Profil/Motor", config: {} },
        { key: "monthly_collections", label: "Aylık Tahsilat", config: {} },
      ],
      inventoryMode: "custom_material_list",
    },
  },

  upholstery_curtain_workshop: {
    key: "upholstery_curtain_workshop",
    category: "İmalat & Atölye",
    title: "Koltuk Döşeme & Perde Atölyesi",
    shortDesc: "Kumaş kartela seçimi, sünger yenileme, fon/tül dikimi ve adrese teslim",
    samplePrompt:
      "Koltuk yüz değiştirme, sünger yenileme ve özel ölçü tül/fon perde dikim atölyesiyiz.",
    blueprint: {
      schemaVersion: "1.0",
      sectorKey: "upholstery_curtain_workshop",
      displayName: "Koltuk Döşeme & Perde Atölyesi",
      businessModel: ["custom_manufacturing", "repair_service", "installation"],
      confidence: 0.96,
      terminology: {
        customer: "Müşteri",
        workOrder: "Atölye Siparişi",
        catalogItem: "Kumaş & Sünger",
        quote: "Fiyat Teklifi",
      },
      enabledModules: ["customers", "quotes", "work_orders", "inventory", "finance", "tracking_link"],
      navigation: [
        { key: "dashboard", label: "Özet Panel", module: "core" },
        { key: "customers", label: "Müşteriler", module: "customers" },
        { key: "quotes", label: "Teklifler", module: "quotes" },
        { key: "work_orders", label: "Döşeme & Dikim", module: "work_orders" },
        { key: "inventory", label: "Kumaş & Malzeme", module: "inventory" },
        { key: "finance", label: "Kasa & Tahsilat", module: "finance" },
      ],
      workflowStages: [
        { key: "pickup_measure", label: "Ölçü / Alım Yapıldı", order: 1, isTerminal: false, triggersStockDeduction: false },
        { key: "fabric_cut", label: "Kumaş Kesim & Dikim", order: 2, isTerminal: false, triggersStockDeduction: true },
        { key: "upholstery", label: "Döşeme / Sünger İşçiliği", order: 3, isTerminal: false, triggersStockDeduction: false },
        { key: "ready_delivery", label: "Teslime Hazır", order: 4, isTerminal: false, triggersStockDeduction: false },
        { key: "delivered", label: "Teslim & Montaj Bitti", order: 5, isTerminal: true, triggersStockDeduction: false },
      ],
      customFields: {
        work_orders: [
          { key: "service_kind", label: "İşlem Türü", type: "select", required: true, options: ["Koltuk Takımı Döşeme", "Sandalye Yenileme", "Tül & Fon Perde", "Stor / Zebra Perde"] },
          { key: "fabric_code", label: "Kumaş / Kartela Kodu", type: "text", required: true },
          { key: "fabric_meters", label: "Metraj (m)", type: "number", required: false },
          { key: "delivery_address", label: "Teslimat Adresi", type: "textarea", required: false },
        ],
        customers: [],
      },
      dashboardWidgets: [
        { key: "stage_count", label: "Atölyedeki İşler", config: { stageKey: "upholstery" } },
        { key: "stage_count", label: "Teslime Hazır", config: { stageKey: "ready_delivery" } },
        { key: "open_quotes_total", label: "Açık Teklifler", config: {} },
        { key: "monthly_collections", label: "Aylık Tahsilat", config: {} },
      ],
      inventoryMode: "custom_material_list",
    },
  },

  wedding_dress_tailor: {
    key: "wedding_dress_tailor",
    category: "İmalat & Atölye",
    title: "Gelinlik, Moda Evi & Özel Dikim",
    shortDesc: "Ölçü kartı, 1. ve 2. prova tarihleri, düğün günü teslim ve kiralama takibi",
    samplePrompt:
      "Gelinlik, nişanlık ve abiye özel dikim moda eviyiz; müşteri ölçüleri ve prova randevuları takip ediyoruz.",
    blueprint: {
      schemaVersion: "1.0",
      sectorKey: "wedding_dress_tailor",
      displayName: "Gelinlik & Moda Evi Atölyesi",
      businessModel: ["custom_manufacturing", "sales"],
      confidence: 0.96,
      terminology: {
        customer: "Gelin / Müşteri",
        workOrder: "Dikim / Prova Siparişi",
        catalogItem: "Kumaş & Dantel",
        quote: "Model Teklifi",
      },
      enabledModules: ["customers", "quotes", "work_orders", "inventory", "finance", "tracking_link"],
      navigation: [
        { key: "dashboard", label: "Özet Panel", module: "core" },
        { key: "customers", label: "Müşteriler", module: "customers" },
        { key: "quotes", label: "Model Teklifleri", module: "quotes" },
        { key: "work_orders", label: "Dikim & Provalar", module: "work_orders" },
        { key: "inventory", label: "Kumaş & Dantel", module: "inventory" },
        { key: "finance", label: "Kapora & Tahsilat", module: "finance" },
      ],
      workflowStages: [
        { key: "measured", label: "Ölçü & Model Onayı", order: 1, isTerminal: false, triggersStockDeduction: false },
        { key: "sewing", label: "Kesim & Dikim", order: 2, isTerminal: false, triggersStockDeduction: true },
        { key: "fitting_1", label: "1. Prova", order: 3, isTerminal: false, triggersStockDeduction: false },
        { key: "fitting_2", label: "2. Prova & Rötuş", order: 4, isTerminal: false, triggersStockDeduction: false },
        { key: "delivered", label: "Teslim Edildi", order: 5, isTerminal: true, triggersStockDeduction: false },
      ],
      customFields: {
        work_orders: [
          { key: "dress_type", label: "Model Tipi", type: "select", required: true, options: ["Gelinlik", "Nişanlık", "Kına Kıyafeti", "Abiye", "Özel Takım"] },
          { key: "event_date", label: "Düğün / Etkinlik Tarihi", type: "date", required: true },
          { key: "measurements", label: "Göğüs / Bel / Basen / Boy", type: "text", required: false, placeholder: "Örn. 88 / 66 / 94 / 168" },
          { key: "sale_or_rent", label: "İşlem", type: "select", required: false, options: ["Özel Dikim Satış", "Kiralama", "Tadilat"] },
        ],
        customers: [],
      },
      customEntities: [
        {
          key: "dress_models",
          label: "Koleksiyon & Kiralık Modeller",
          singularLabel: "Model",
          description: "Atölyedeki hazır gelinlik ve abiye modelleri",
          fields: [
            { key: "model_code", label: "Model Kodu", type: "text", required: true },
            { key: "size", label: "Beden", type: "text", required: false },
            { key: "rent_price", label: "Kiralama Fiyatı (₺)", type: "currency", required: false },
          ],
        },
      ],
      dashboardWidgets: [
        { key: "stage_count", label: "Provadaki Siparişler", config: { stageKey: "fitting_1" } },
        { key: "upcoming_due", label: "Yaklaşan Teslimler", config: { days: 7 } },
        { key: "open_quotes_total", label: "Açık Teklifler", config: {} },
        { key: "monthly_collections", label: "Aylık Tahsilat", config: {} },
      ],
      inventoryMode: "custom_material_list",
    },
  },

  auto_detailing_wrapping: {
    key: "auto_detailing_wrapping",
    category: "Servis & Saha",
    title: "Oto Kuaför, PPF & Cam Filmi",
    shortDesc: "Araç kabul, boya düzeltme, PPF/seramik kaplama, garanti ve önce/sonra foto",
    samplePrompt:
      "Oto detailing, PPF şeffaf kaplama, seramik kaplama ve cam filmi uygulaması yapıyoruz; araç plakası ve garanti takip ediyoruz.",
    blueprint: {
      schemaVersion: "1.0",
      sectorKey: "auto_detailing_wrapping",
      displayName: "Oto Kuaför, PPF & Detailing Merkezi",
      businessModel: ["repair_service", "sales"],
      confidence: 0.96,
      terminology: {
        customer: "Araç Sahibi",
        workOrder: "Uygulama Kartı",
        catalogItem: "Folyo & Kimyasal",
        quote: "Paket Teklifi",
      },
      enabledModules: ["customers", "quotes", "work_orders", "inventory", "finance", "tracking_link"],
      navigation: [
        { key: "dashboard", label: "Özet Panel", module: "core" },
        { key: "customers", label: "Müşteriler", module: "customers" },
        { key: "quotes", label: "Paket Teklifleri", module: "quotes" },
        { key: "work_orders", label: "Stüdyodaki Araçlar", module: "work_orders" },
        { key: "inventory", label: "Folyo & Sarf Stoğu", module: "inventory" },
        { key: "finance", label: "Kasa & Tahsilat", module: "finance" },
      ],
      workflowStages: [
        { key: "intake", label: "Araç Kabul & Foto", order: 1, isTerminal: false, triggersStockDeduction: false },
        { key: "prep_polish", label: "Yıkama & Boya Düzeltme", order: 2, isTerminal: false, triggersStockDeduction: false },
        { key: "applying", label: "PPF / Seramik / Film", order: 3, isTerminal: false, triggersStockDeduction: true },
        { key: "curing", label: "Kürleşme & Son Kontrol", order: 4, isTerminal: false, triggersStockDeduction: false },
        { key: "delivered", label: "Teslim Edildi", order: 5, isTerminal: true, triggersStockDeduction: false },
      ],
      customFields: {
        work_orders: [
          { key: "plate_no", label: "Plaka", type: "text", required: true, placeholder: "34 ABC 123" },
          { key: "vehicle_model", label: "Marka / Model / Renk", type: "text", required: true },
          { key: "package_type", label: "Uygulama Paketi", type: "select", required: true, options: ["Komple PPF Kaplama", "Ön Kaput PPF", "Seramik Kaplama", "Cam Filmi", "Pasta Cila + Detaylı Temizlik"] },
          { key: "warranty_years", label: "Garanti Süresi (Yıl)", type: "number", required: false },
        ],
        customers: [],
      },
      customEntities: [
        {
          key: "studio_vehicles",
          label: "Araç & Garanti Sicili",
          singularLabel: "Araç",
          description: "Uygulama yapılan araçların plaka, folyo markası ve garanti kayıtları",
          fields: [
            { key: "plate", label: "Plaka", type: "text", required: true },
            { key: "brand_model", label: "Marka / Model", type: "text", required: true },
            { key: "film_brand", label: "Folyo / Seramik Markası", type: "text", required: false },
          ],
        },
      ],
      dashboardWidgets: [
        { key: "stage_count", label: "Uygulamadaki Araç", config: { stageKey: "applying" } },
        { key: "stage_count", label: "Kürleşme / Kontrol", config: { stageKey: "curing" } },
        { key: "low_stock_count", label: "Kritik Folyo Stoğu", config: {} },
        { key: "monthly_collections", label: "Aylık Ciro", config: {} },
      ],
      inventoryMode: "parts_consumption",
    },
  },

  elevator_maintenance: {
    key: "elevator_maintenance",
    category: "Servis & Saha",
    title: "Asansör Bakım & Arıza Servisi",
    shortDesc: "Aylık periyodik bakım, bina/asansör sicili, etiket rengi ve acil arıza takibi",
    samplePrompt:
      "Site ve apartmanların aylık asansör bakımını, kırmızı/mavi etiket revizyonlarını ve acil arıza servisini yönetiyoruz.",
    blueprint: {
      schemaVersion: "1.0",
      sectorKey: "elevator_maintenance",
      displayName: "Asansör Bakım & Revizyon Servisi",
      businessModel: ["field_service", "repair_service"],
      confidence: 0.96,
      terminology: {
        customer: "Site / Bina Yönetimi",
        workOrder: "Bakım / Arıza Kaydı",
        catalogItem: "Yedek Parça",
        quote: "Revizyon Teklifi",
      },
      enabledModules: ["customers", "quotes", "work_orders", "inventory", "finance", "tracking_link"],
      navigation: [
        { key: "dashboard", label: "Özet Panel", module: "core" },
        { key: "customers", label: "Binalar & Siteler", module: "customers" },
        { key: "quotes", label: "Revizyon Teklifleri", module: "quotes" },
        { key: "work_orders", label: "Bakım & Arıza", module: "work_orders" },
        { key: "inventory", label: "Yedek Parça", module: "inventory" },
        { key: "finance", label: "Aylık Aidat & Cari", module: "finance" },
      ],
      workflowStages: [
        { key: "reported", label: "Bakım / Arıza Talebi", order: 1, isTerminal: false, triggersStockDeduction: false },
        { key: "dispatched", label: "Ekip Yönlendirildi", order: 2, isTerminal: false, triggersStockDeduction: false },
        { key: "in_service", label: "Müdahale / Parça Değişimi", order: 3, isTerminal: false, triggersStockDeduction: true },
        { key: "tested", label: "Test & Etiket Kontrolü", order: 4, isTerminal: false, triggersStockDeduction: false },
        { key: "closed", label: "Tamamlandı", order: 5, isTerminal: true, triggersStockDeduction: false },
      ],
      customFields: {
        work_orders: [
          { key: "service_type", label: "İşlem Türü", type: "select", required: true, options: ["Aylık Periyodik Bakım", "Acil Arıza", "Kırmızı Etiket Revizyonu", "Kurtarma / Kontrol"] },
          { key: "elevator_tag", label: "Etiket Durumu", type: "select", required: false, options: ["Yeşil", "Mavi", "Sarı", "Kırmızı"] },
          { key: "building_block", label: "Blok / Asansör No", type: "text", required: false },
        ],
        customers: [],
      },
      customEntities: [
        {
          key: "elevators",
          label: "Bina & Asansör Sicili",
          singularLabel: "Asansör",
          description: "Bakım sözleşmeli asansörlerin kimlik no, durak sayısı ve etiket durumu",
          fields: [
            { key: "identity_no", label: "Asansör Kimlik No", type: "text", required: true },
            { key: "stops", label: "Durak Sayısı", type: "number", required: false },
            { key: "label_color", label: "Güncel Etiket", type: "select", required: false, options: ["Yeşil", "Mavi", "Sarı", "Kırmızı"] },
          ],
        },
      ],
      dashboardWidgets: [
        { key: "stage_count", label: "Açık Arıza / Bakım", config: { stageKey: "reported" } },
        { key: "stage_count", label: "Sahadaki Ekipler", config: { stageKey: "in_service" } },
        { key: "low_stock_count", label: "Kritik Parça", config: {} },
        { key: "monthly_collections", label: "Aylık Bakım Geliri", config: {} },
      ],
      inventoryMode: "parts_consumption",
    },
  },

  security_camera_alarm: {
    key: "security_camera_alarm",
    category: "Servis & Saha",
    title: "Güvenlik Kamerası & Alarm",
    shortDesc: "Keşif, CCTV/NVR kurulumu, kablolama, alarm sistemi ve cihaz envanteri",
    samplePrompt:
      "IP güvenlik kamerası, hırsız alarmı, bariyer ve network altyapı kurulumu ile teknik servisi yapıyoruz.",
    blueprint: {
      schemaVersion: "1.0",
      sectorKey: "security_camera_alarm",
      displayName: "Güvenlik Sistemleri & CCTV Kurulum",
      businessModel: ["installation", "field_service"],
      confidence: 0.96,
      terminology: {
        customer: "Müşteri / İşyeri",
        workOrder: "Kurulum / Servis Emri",
        catalogItem: "Kamera & Ekipman",
        quote: "Sistem Teklifi",
      },
      enabledModules: ["customers", "quotes", "work_orders", "inventory", "finance", "tracking_link"],
      navigation: [
        { key: "dashboard", label: "Özet Panel", module: "core" },
        { key: "customers", label: "Müşteriler", module: "customers" },
        { key: "quotes", label: "Sistem Teklifleri", module: "quotes" },
        { key: "work_orders", label: "Kurulum & Servis", module: "work_orders" },
        { key: "inventory", label: "Kamera & Ekipman", module: "inventory" },
        { key: "finance", label: "Cari & Tahsilat", module: "finance" },
      ],
      workflowStages: [
        { key: "survey", label: "Keşif & Proje", order: 1, isTerminal: false, triggersStockDeduction: false },
        { key: "cabling", label: "Kablolama & Altyapı", order: 2, isTerminal: false, triggersStockDeduction: true },
        { key: "device_install", label: "Cihaz Montajı", order: 3, isTerminal: false, triggersStockDeduction: false },
        { key: "mobile_setup", label: "Mobil İzleme & Test", order: 4, isTerminal: false, triggersStockDeduction: false },
        { key: "handed_over", label: "Teslim Edildi", order: 5, isTerminal: true, triggersStockDeduction: false },
      ],
      customFields: {
        work_orders: [
          { key: "system_kind", label: "Sistem Tipi", type: "select", required: true, options: ["IP Kamera (CCTV)", "Hırsız Alarmı", "Yangın Algılama", "Kartlı Geçiş / Bariyer", "Network / Wi-Fi"] },
          { key: "camera_count", label: "Kamera / Sensör Adedi", type: "number", required: false },
          { key: "nvr_hdd", label: "Kayıt Cihazı / HDD", type: "text", required: false },
        ],
        customers: [],
      },
      customEntities: [
        {
          key: "installed_systems",
          label: "Kurulu Sistem & Cihazlar",
          singularLabel: "Sistem",
          description: "Müşteri lokasyonundaki NVR/DVR seri no ve garanti bilgileri",
          fields: [
            { key: "device_model", label: "NVR / Panel Modeli", type: "text", required: true },
            { key: "serial_no", label: "Seri No", type: "text", required: false },
            { key: "location", label: "Kurulum Adresi", type: "text", required: false },
          ],
        },
      ],
      dashboardWidgets: [
        { key: "stage_count", label: "Aktif Kurulumlar", config: { stageKey: "device_install" } },
        { key: "open_quotes_total", label: "Açık Sistem Teklifleri", config: {} },
        { key: "low_stock_count", label: "Kritik Ekipman", config: {} },
        { key: "monthly_collections", label: "Aylık Tahsilat", config: {} },
      ],
      inventoryMode: "parts_consumption",
    },
  },

  pest_control_cleaning: {
    key: "pest_control_cleaning",
    category: "Servis & Saha",
    title: "İlaçlama & Kurumsal Temizlik",
    shortDesc: "Periyodik haşere ilaçlama, dezenfeksiyon, ofis/inşaat sonrası temizlik ekibi",
    samplePrompt:
      "Ev, restoran ve fabrikalara periyodik haşere ilaçlama ve kurumsal temizlik hizmeti veriyoruz.",
    blueprint: {
      schemaVersion: "1.0",
      sectorKey: "pest_control_cleaning",
      displayName: "İlaçlama & Kurumsal Temizlik Hizmetleri",
      businessModel: ["field_service", "repair_service"],
      confidence: 0.95,
      terminology: {
        customer: "Müşteri / İşletme",
        workOrder: "Hizmet Randevusu",
        catalogItem: "İlaç & Sarf",
        quote: "Hizmet Teklifi",
      },
      enabledModules: ["customers", "quotes", "work_orders", "inventory", "finance", "tracking_link"],
      navigation: [
        { key: "dashboard", label: "Özet Panel", module: "core" },
        { key: "customers", label: "Müşteriler", module: "customers" },
        { key: "quotes", label: "Teklifler", module: "quotes" },
        { key: "work_orders", label: "Randevular & Ekipler", module: "work_orders" },
        { key: "inventory", label: "İlaç & Kimyasal", module: "inventory" },
        { key: "finance", label: "Tahsilat & Cari", module: "finance" },
      ],
      workflowStages: [
        { key: "scheduled", label: "Randevu Planlandı", order: 1, isTerminal: false, triggersStockDeduction: false },
        { key: "on_way", label: "Ekip Sahada", order: 2, isTerminal: false, triggersStockDeduction: false },
        { key: "applying", label: "Uygulama Yapılıyor", order: 3, isTerminal: false, triggersStockDeduction: true },
        { key: "completed", label: "Tamamlandı & Raporlandı", order: 4, isTerminal: true, triggersStockDeduction: false },
      ],
      customFields: {
        work_orders: [
          { key: "service_scope", label: "Hizmet Türü", type: "select", required: true, options: ["Haşere İlaçlama", "Kemirgen Kontrolü", "İnşaat Sonrası Temizlik", "Ofis / Villa Temizliği", "Dezenfeksiyon"] },
          { key: "area_sqm", label: "Alan (m²)", type: "number", required: false },
          { key: "address", label: "Uygulama Adresi", type: "textarea", required: true },
        ],
        customers: [],
      },
      dashboardWidgets: [
        { key: "stage_count", label: "Planlı Randevular", config: { stageKey: "scheduled" } },
        { key: "stage_count", label: "Sahadaki Ekipler", config: { stageKey: "on_way" } },
        { key: "open_quotes_total", label: "Açık Teklifler", config: {} },
        { key: "monthly_collections", label: "Aylık Tahsilat", config: {} },
      ],
      inventoryMode: "parts_consumption",
    },
  },

  solar_energy_epc: {
    key: "solar_energy_epc",
    category: "İnşaat & Taahhüt",
    title: "Güneş Enerjisi (GES) & Isı Pompası",
    shortDesc: "kWp keşif, çağrı mektubu/onay, panel & inverter kurulumu ve devreye alma",
    samplePrompt:
      "Çatı ve arazi güneş enerjisi santrali (GES) ile ısı pompası kurulumu, proje onayı ve devreye alma yapıyoruz.",
    blueprint: {
      schemaVersion: "1.0",
      sectorKey: "solar_energy_epc",
      displayName: "Güneş Enerjisi (GES) & Yenilenebilir Enerji",
      businessModel: ["installation", "sales"],
      confidence: 0.96,
      terminology: {
        customer: "Yatırımcı / Müşteri",
        workOrder: "GES Projesi",
        catalogItem: "Panel & İnverter",
        quote: "Fizibilite Teklifi",
      },
      enabledModules: ["customers", "quotes", "work_orders", "inventory", "finance", "tracking_link"],
      navigation: [
        { key: "dashboard", label: "Özet Panel", module: "core" },
        { key: "customers", label: "Müşteriler", module: "customers" },
        { key: "quotes", label: "Fizibilite & Teklif", module: "quotes" },
        { key: "work_orders", label: "Aktif GES Projeleri", module: "work_orders" },
        { key: "inventory", label: "Panel & İnverter", module: "inventory" },
        { key: "finance", label: "Hakediş & Tahsilat", module: "finance" },
      ],
      workflowStages: [
        { key: "feasibility", label: "Keşif & Fizibilite", order: 1, isTerminal: false, triggersStockDeduction: false },
        { key: "permit", label: "Çağrı Mektubu / Proje Onayı", order: 2, isTerminal: false, triggersStockDeduction: false },
        { key: "mounting", label: "Konstrüksiyon & Panel Montajı", order: 3, isTerminal: false, triggersStockDeduction: true },
        { key: "commissioning", label: "İnverter & Kabul Testi", order: 4, isTerminal: false, triggersStockDeduction: false },
        { key: "live", label: "Devreye Alındı", order: 5, isTerminal: true, triggersStockDeduction: false },
      ],
      customFields: {
        work_orders: [
          { key: "system_type", label: "Sistem Tipi", type: "select", required: true, options: ["On-Grid Çatı GES", "Off-Grid Akülü GES", "Tarımsal Sulama GES", "Isı Pompası"] },
          { key: "capacity_kwp", label: "Kurulu Güç (kWp)", type: "number", required: true },
          { key: "panel_count", label: "Panel Adedi", type: "number", required: false },
          { key: "inverter_brand", label: "İnverter Markası", type: "text", required: false },
        ],
        customers: [],
      },
      dashboardWidgets: [
        { key: "stage_count", label: "Montajdaki Projeler", config: { stageKey: "mounting" } },
        { key: "open_quotes_total", label: "Açık Teklifler", config: {} },
        { key: "low_stock_count", label: "Kritik Panel/İnverter", config: {} },
        { key: "monthly_collections", label: "Aylık Hakediş", config: {} },
      ],
      inventoryMode: "parts_consumption",
    },
  },

  landscaping_pool: {
    key: "landscaping_pool",
    category: "İnşaat & Taahhüt",
    title: "Peyzaj, Bahçe & Havuz Yapım/Bakım",
    shortDesc: "Otomatik sulama, rulo çim, yüzme havuzu yapımı ve sezonluk bakım takibi",
    samplePrompt:
      "Villa bahçe peyzajı, otomatik sulama, yüzme havuzu inşaatı ve haftalık havuz bakımı yapıyoruz.",
    blueprint: {
      schemaVersion: "1.0",
      sectorKey: "landscaping_pool",
      displayName: "Peyzaj, Bahçe & Havuz Uygulama",
      businessModel: ["installation", "field_service"],
      confidence: 0.95,
      terminology: {
        customer: "Müşteri / Site",
        workOrder: "Peyzaj / Havuz İşi",
        catalogItem: "Bitki & Ekipman",
        quote: "Proje Teklifi",
      },
      enabledModules: ["customers", "quotes", "work_orders", "inventory", "finance", "tracking_link"],
      navigation: [
        { key: "dashboard", label: "Özet Panel", module: "core" },
        { key: "customers", label: "Müşteriler", module: "customers" },
        { key: "quotes", label: "Proje Teklifleri", module: "quotes" },
        { key: "work_orders", label: "Uygulama & Bakım", module: "work_orders" },
        { key: "inventory", label: "Bitki & Havuz Stoğu", module: "inventory" },
        { key: "finance", label: "Tahsilat & Gider", module: "finance" },
      ],
      workflowStages: [
        { key: "survey", label: "Keşif & Tasarım", order: 1, isTerminal: false, triggersStockDeduction: false },
        { key: "infrastructure", label: "Altyapı & Sulama / Tesisat", order: 2, isTerminal: false, triggersStockDeduction: true },
        { key: "planting_finish", label: "Bitkilendirme / Kaplama", order: 3, isTerminal: false, triggersStockDeduction: false },
        { key: "completed", label: "Teslim Edildi", order: 4, isTerminal: true, triggersStockDeduction: false },
      ],
      customFields: {
        work_orders: [
          { key: "job_kind", label: "İş Türü", type: "select", required: true, options: ["Bahçe Peyzajı", "Otomatik Sulama", "Yüzme Havuzu Yapımı", "Periyodik Havuz / Bahçe Bakımı"] },
          { key: "area_sqm", label: "Alan (m²)", type: "number", required: false },
          { key: "site_address", label: "Villa / Site Adresi", type: "textarea", required: true },
        ],
        customers: [],
      },
      dashboardWidgets: [
        { key: "stage_count", label: "Aktif Uygulamalar", config: { stageKey: "planting_finish" } },
        { key: "open_quotes_total", label: "Açık Teklifler", config: {} },
        { key: "low_stock_count", label: "Kritik Malzeme", config: {} },
        { key: "monthly_collections", label: "Aylık Tahsilat", config: {} },
      ],
      inventoryMode: "custom_material_list",
    },
  },

  dental_lab_prosthetics: {
    key: "dental_lab_prosthetics",
    category: "Özel Hizmet & Sağlık",
    title: "Diş Protez Laboratuvarı",
    shortDesc: "Klinik/hekim ölçü kabul, CAD/CAM zirkonyum kazıma, prova ve kurye teslimi",
    samplePrompt:
      "Diş hekimleri ve kliniklere zirkonyum, porselen ve implant üstü protez üreten diş laboratuvarıyız.",
    blueprint: {
      schemaVersion: "1.0",
      sectorKey: "dental_lab_prosthetics",
      displayName: "Diş Protez Laboratuvarı Yönetimi",
      businessModel: ["custom_manufacturing", "wholesale_dealer"],
      confidence: 0.97,
      terminology: {
        customer: "Hekim / Klinik",
        workOrder: "Protez İş Fişi",
        catalogItem: "Blok & Porselen",
        quote: "Fiyat Listesi",
      },
      enabledModules: ["customers", "quotes", "work_orders", "inventory", "finance", "tracking_link"],
      navigation: [
        { key: "dashboard", label: "Özet Panel", module: "core" },
        { key: "customers", label: "Hekimler & Klinikler", module: "customers" },
        { key: "quotes", label: "Teklifler", module: "quotes" },
        { key: "work_orders", label: "Laboratuvar İşleri", module: "work_orders" },
        { key: "inventory", label: "Zirkonyum & Malzeme", module: "inventory" },
        { key: "finance", label: "Klinik Carileri", module: "finance" },
      ],
      workflowStages: [
        { key: "impression_in", label: "Ölçü / Tarama Kabul", order: 1, isTerminal: false, triggersStockDeduction: false },
        { key: "cad_cam", label: "CAD/CAM Tasarım & Kazıma", order: 2, isTerminal: false, triggersStockDeduction: true },
        { key: "porcelain", label: "Porselen / Glaze Fırın", order: 3, isTerminal: false, triggersStockDeduction: false },
        { key: "try_in", label: "Klinik Provada", order: 4, isTerminal: false, triggersStockDeduction: false },
        { key: "delivered", label: "Kliniğe Teslim Edildi", order: 5, isTerminal: true, triggersStockDeduction: false },
      ],
      customFields: {
        work_orders: [
          { key: "patient_name", label: "Hasta Adı / Ref", type: "text", required: true },
          { key: "prosthesis_type", label: "Protez Türü", type: "select", required: true, options: ["Zirkonyum", "Monolitik Zirkonyum", "Metal Destekli Porselen", "E-Max Lamina", "İmplant Üstü", "Gece Plağı"] },
          { key: "tooth_count", label: "Üye (Diş) Sayısı", type: "number", required: true },
          { key: "shade_color", label: "Renk Skala (A1, A2, BL2...)", type: "text", required: true },
        ],
        customers: [],
      },
      customEntities: [
        {
          key: "doctors",
          label: "Hekim & Klinik Kartları",
          singularLabel: "Hekim",
          description: "Çalışılan diş hekimleri, kurye güzergahı ve özel tercihleri",
          fields: [
            { key: "clinic_name", label: "Klinik Adı", type: "text", required: true },
            { key: "courier_route", label: "Kurye Bölgesi", type: "text", required: false },
            { key: "preferred_shade", label: "Skala Tercihi (Vita/3D)", type: "text", required: false },
          ],
        },
      ],
      dashboardWidgets: [
        { key: "stage_count", label: "CAD/CAM Üretimde", config: { stageKey: "cad_cam" } },
        { key: "stage_count", label: "Provadaki İşler", config: { stageKey: "try_in" } },
        { key: "low_stock_count", label: "Kritik Blok Stoğu", config: {} },
        { key: "monthly_collections", label: "Aylık Tahsilat", config: {} },
      ],
      inventoryMode: "recipe_bom",
    },
  },

  photography_production: {
    key: "photography_production",
    category: "Özel Hizmet & Sağlık",
    title: "Fotoğraf, Video & Prodüksiyon",
    shortDesc: "Düğün/ürün çekim rezervasyonu, kurgu/montaj, revize ve albüm/dosya teslimi",
    samplePrompt:
      "Düğün fotoğrafçılığı, tanıtım filmi ve e-ticaret ürün çekimi yapan prodüksiyon stüdyosuyuz.",
    blueprint: {
      schemaVersion: "1.0",
      sectorKey: "photography_production",
      displayName: "Fotoğraf, Video & Prodüksiyon Stüdyosu",
      businessModel: ["sales", "field_service"],
      confidence: 0.96,
      terminology: {
        customer: "Müşteri / Marka",
        workOrder: "Çekim Projesi",
        catalogItem: "Paket & Albüm",
        quote: "Çekim Teklifi",
      },
      enabledModules: ["customers", "quotes", "work_orders", "finance", "tracking_link"],
      navigation: [
        { key: "dashboard", label: "Özet Panel", module: "core" },
        { key: "customers", label: "Müşteriler", module: "customers" },
        { key: "quotes", label: "Çekim Teklifleri", module: "quotes" },
        { key: "work_orders", label: "Çekim & Kurgu", module: "work_orders" },
        { key: "finance", label: "Kapora & Tahsilat", module: "finance" },
      ],
      workflowStages: [
        { key: "booked", label: "Rezervasyon & Kapora", order: 1, isTerminal: false, triggersStockDeduction: false },
        { key: "shooting", label: "Çekim Tamamlandı", order: 2, isTerminal: false, triggersStockDeduction: false },
        { key: "editing", label: "Kurgu / Retouch", order: 3, isTerminal: false, triggersStockDeduction: false },
        { key: "client_review", label: "Müşteri Onayında", order: 4, isTerminal: false, triggersStockDeduction: false },
        { key: "delivered", label: "Albüm / Dosya Teslim", order: 5, isTerminal: true, triggersStockDeduction: false },
      ],
      customFields: {
        work_orders: [
          { key: "shoot_type", label: "Çekim Türü", type: "select", required: true, options: ["Düğün / Dış Çekim", "Ürün / E-Ticaret", "Tanıtım Filmi / Reels", "Kurumsal Etkinlik", "Drone Çekimi"] },
          { key: "shoot_location", label: "Çekim Mekanı", type: "text", required: false },
          { key: "deliverables", label: "Teslimat Kapsamı (Albüm/Video)", type: "text", required: false },
        ],
        customers: [],
      },
      dashboardWidgets: [
        { key: "stage_count", label: "Rezerve Çekimler", config: { stageKey: "booked" } },
        { key: "stage_count", label: "Kurgudaki Projeler", config: { stageKey: "editing" } },
        { key: "open_quotes_total", label: "Açık Teklifler", config: {} },
        { key: "monthly_collections", label: "Aylık Tahsilat", config: {} },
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
