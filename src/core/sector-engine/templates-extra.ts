import type { SectorTemplateMeta } from "./templates";

export type ExtraSectorKey =
  | "tent_awning_tarpaulin"
  | "steel_door_manufacturing"
  | "packaging_corrugated_box"
  | "glass_mirror_workshop"
  | "jewelry_goldsmith_workshop"
  | "shoe_leather_workshop"
  | "plastic_injection_mold"
  | "kitchen_industrial_stainless"
  | "hvac_chiller_ventilation"
  | "auto_body_paint_shop"
  | "motorcycle_ebike_service"
  | "boat_marine_maintenance"
  | "forklift_generator_service"
  | "locksmith_auto_key"
  | "natural_gas_heating"
  | "insulation_waterproofing"
  | "drilling_borehole_pump"
  | "prefab_container_house"
  | "dental_clinic_patient"
  | "physiotherapy_dietitian"
  | "accounting_tax_office"
  | "real_estate_portfolio"
  | "rent_a_car_fleet"
  | "wholesale_distribution";

type ExtraTemplateMap = Record<ExtraSectorKey, SectorTemplateMeta>;

export const EXTRA_SECTOR_TEMPLATES: ExtraTemplateMap = {
  tent_awning_tarpaulin: {
    key: "tent_awning_tarpaulin",
    category: "İmalat & Atölye",
    title: "Tente, Branda & Kış Bahçesi",
    shortDesc: "Mafsallı tente, kamyon brandası, motorlu sistem ölçü ve montaj takibi",
    samplePrompt:
      "Mafsallı tente, raylı pergola ve şeffaf kış bahçesi brandası üretip adreste montajını yapıyoruz.",
    blueprint: {
      schemaVersion: "1.0",
      sectorKey: "tent_awning_tarpaulin",
      displayName: "Tente, Branda & Kış Bahçesi İmalatı",
      businessModel: ["custom_manufacturing", "installation"],
      confidence: 0.96,
      terminology: {
        customer: "Müşteri",
        workOrder: "Tente Siparişi",
        catalogItem: "Kumaş & Profil",
        quote: "Keşif Teklifi",
      },
      enabledModules: ["customers", "quotes", "work_orders", "inventory", "finance", "tracking_link"],
      navigation: [
        { key: "dashboard", label: "Özet Panel", module: "core" },
        { key: "customers", label: "Müşteriler", module: "customers" },
        { key: "quotes", label: "Keşif & Teklifler", module: "quotes" },
        { key: "work_orders", label: "Tente İmalat", module: "work_orders" },
        { key: "inventory", label: "Kumaş & Motor", module: "inventory" },
        { key: "finance", label: "Tahsilat & Cari", module: "finance" },
      ],
      workflowStages: [
        { key: "survey", label: "Keşif & Ölçü", order: 1, isTerminal: false, triggersStockDeduction: false },
        { key: "sewing", label: "Kumaş Kesim & Dikim", order: 2, isTerminal: false, triggersStockDeduction: true },
        { key: "frame", label: "İskelet & Motor", order: 3, isTerminal: false, triggersStockDeduction: false },
        { key: "install", label: "Adreste Montaj", order: 4, isTerminal: false, triggersStockDeduction: false },
        { key: "done", label: "Teslim Edildi", order: 5, isTerminal: true, triggersStockDeduction: false },
      ],
      customFields: {
        work_orders: [
          { key: "system_type", label: "Sistem Türü", type: "select", required: true, options: ["Mafsallı Tente", "Kasetli Tente", "Şeffaf Kış Bahçesi", "Kamyon / Tır Brandası", "Raylı Pergola"] },
          { key: "dimensions", label: "Cephe × Açılım (cm)", type: "text", required: true, placeholder: "Örn. 500 × 300 cm" },
          { key: "fabric_code", label: "Akrilik Kumaş / Renk Kodu", type: "text", required: false },
          { key: "motorized", label: "Motor & Kumanda", type: "select", required: false, options: ["Manuel Çevirme", "Somfy Motor", "Mosel Motor", "Sensörlü Motor"] },
        ],
        customers: [],
      },
      customEntities: [
        {
          key: "fabric_catalog",
          label: "Kumaş & Kartela Kodları",
          singularLabel: "Kumaş Kartı",
          description: "Akrilik, blackout ve PVC branda kartela bilgileri",
          fields: [
            { key: "brand", label: "Marka", type: "text", required: true },
            { key: "color_code", label: "Renk Kodu", type: "text", required: true },
          ],
        },
      ],
      dashboardWidgets: [
        { key: "stage_count", label: "Keşif Bekleyen", config: { stageKey: "survey" } },
        { key: "stage_count", label: "İmalattakiler", config: { stageKey: "sewing" } },
        { key: "low_stock_count", label: "Kritik Stok", config: {} },
        { key: "monthly_collections", label: "Aylık Tahsilat", config: {} },
      ],
      inventoryMode: "parts_consumption",
    },
  },

  steel_door_manufacturing: {
    key: "steel_door_manufacturing",
    category: "İmalat & Atölye",
    title: "Çelik Kapı & Oda Kapısı",
    shortDesc: "Ölçü alma, kasa/kanat üretimi, kilit montajı ve şantiye teslimatı",
    samplePrompt:
      "Daire çelik kapısı, villa kapısı ve lake iç oda kapısı üretip bina ve şantiyelere montaj yapıyoruz.",
    blueprint: {
      schemaVersion: "1.0",
      sectorKey: "steel_door_manufacturing",
      displayName: "Çelik Kapı & Oda Kapısı İmalatı",
      businessModel: ["custom_manufacturing", "installation"],
      confidence: 0.96,
      terminology: {
        customer: "Müşteri / Müteahhit",
        workOrder: "Kapı Siparişi",
        catalogItem: "Kilit & Aksesuar",
        quote: "Kapı Teklifi",
      },
      enabledModules: ["customers", "quotes", "work_orders", "inventory", "finance", "tracking_link"],
      navigation: [
        { key: "dashboard", label: "Özet Panel", module: "core" },
        { key: "customers", label: "Müşteriler", module: "customers" },
        { key: "quotes", label: "Teklifler", module: "quotes" },
        { key: "work_orders", label: "Kapı Üretimi", module: "work_orders" },
        { key: "inventory", label: "Sac, Panel & Kilit", module: "inventory" },
        { key: "finance", label: "Cari & Tahsilat", module: "finance" },
      ],
      workflowStages: [
        { key: "measured", label: "Ölçü Alındı", order: 1, isTerminal: false, triggersStockDeduction: false },
        { key: "body", label: "Kasa & Sac İmalat", order: 2, isTerminal: false, triggersStockDeduction: true },
        { key: "cladding", label: "Panel & Kilit Montajı", order: 3, isTerminal: false, triggersStockDeduction: false },
        { key: "install", label: "Adreste Montaj", order: 4, isTerminal: false, triggersStockDeduction: false },
        { key: "delivered", label: "Teslim Edildi", order: 5, isTerminal: true, triggersStockDeduction: false },
      ],
      customFields: {
        work_orders: [
          { key: "door_type", label: "Kapı Türü", type: "select", required: true, options: ["Daire Çelik Kapı", "Villa Dış Kapı", "Lake Oda Kapısı", "Yangın Kapısı", "Bina Giriş Kapısı"] },
          { key: "opening_size", label: "Duvar Boşluğu (En×Boy×Kasa)", type: "text", required: true, placeholder: "Örn. 100×210×22 cm" },
          { key: "swing_dir", label: "Açılış Yönü", type: "select", required: true, options: ["Sağ İç", "Sol İç", "Sağ Dış", "Sol Dış"] },
          { key: "lock_brand", label: "Kilit Sistemi", type: "text", required: false, placeholder: "Örn. Kale Merkezi / Parmak İzli" },
        ],
        customers: [],
      },
      customEntities: [
        {
          key: "door_models",
          label: "Kapı Modelleri",
          singularLabel: "Kapı Modeli",
          description: "Katalog kapı modelleri ve standart sac/panel özellikleri",
          fields: [
            { key: "model_code", label: "Model Kodu", type: "text", required: true },
            { key: "base_price", label: "Standart Fiyat (₺)", type: "currency", required: false },
          ],
        },
      ],
      dashboardWidgets: [
        { key: "stage_count", label: "Ölçü Bekleyen", config: { stageKey: "measured" } },
        { key: "stage_count", label: "Üretimdekiler", config: { stageKey: "body" } },
        { key: "low_stock_count", label: "Kritik Kilit/Panel", config: {} },
        { key: "monthly_collections", label: "Aylık Tahsilat", config: {} },
      ],
      inventoryMode: "recipe_bom",
    },
  },

  packaging_corrugated_box: {
    key: "packaging_corrugated_box",
    category: "İmalat & Atölye",
    title: "Ambalaj, Koli & Kutu İmalatı",
    shortDesc: "Oluklu mukavva koli, özel baskılı kutu, bıçak izi ve parti sevkiyat",
    samplePrompt:
      "E-ticaret ve sanayi firmalarına özel ölçü baskılı oluklu koli ve karton kutu üretiyoruz.",
    blueprint: {
      schemaVersion: "1.0",
      sectorKey: "packaging_corrugated_box",
      displayName: "Ambalaj, Koli & Kutu İmalatı",
      businessModel: ["series_manufacturing", "custom_manufacturing"],
      confidence: 0.95,
      terminology: {
        customer: "Müşteri Firma",
        workOrder: "Üretim Emri",
        catalogItem: "Kağıt & Levha",
        quote: "Birim Fiyat Teklifi",
      },
      enabledModules: ["customers", "quotes", "work_orders", "inventory", "finance", "tracking_link"],
      navigation: [
        { key: "dashboard", label: "Özet Panel", module: "core" },
        { key: "customers", label: "Müşteriler", module: "customers" },
        { key: "quotes", label: "Teklifler", module: "quotes" },
        { key: "work_orders", label: "Üretim Emirleri", module: "work_orders" },
        { key: "inventory", label: "Levha & Klişe", module: "inventory" },
        { key: "finance", label: "Cari & Tahsilat", module: "finance" },
      ],
      workflowStages: [
        { key: "cliche", label: "Bıçak & Klişe Onayı", order: 1, isTerminal: false, triggersStockDeduction: false },
        { key: "printing", label: "Baskı & Kesim", order: 2, isTerminal: false, triggersStockDeduction: true },
        { key: "gluing", label: "Yapıştırma & Paket", order: 3, isTerminal: false, triggersStockDeduction: false },
        { key: "shipped", label: "Sevk Edildi", order: 4, isTerminal: true, triggersStockDeduction: false },
      ],
      customFields: {
        work_orders: [
          { key: "box_dims", label: "Koli Ölçüsü (E×B×Y cm)", type: "text", required: true, placeholder: "Örn. 40×30×25 cm" },
          { key: "flute_type", label: "Dalga / Kalite", type: "select", required: true, options: ["E Dalga", "B Dalga", "BC Çift Oluk", "Kraft", "Kuşe Sıvamalı"] },
          { key: "quantity", label: "Sipariş Adedi", type: "number", required: true },
          { key: "print_colors", label: "Baskı Renk Sayısı", type: "text", required: false, placeholder: "Örn. 2 Renk Flekso" },
        ],
        customers: [],
      },
      customEntities: [
        {
          key: "die_molds",
          label: "Bıçak & Klişe Arşivi",
          singularLabel: "Bıçak / Klişe",
          description: "Müşterilere ait kayıtlı kutu bıçakları ve klişe numaraları",
          fields: [
            { key: "mold_no", label: "Bıçak / Raf No", type: "text", required: true },
            { key: "dimensions", label: "Ölçü", type: "text", required: false },
          ],
        },
      ],
      dashboardWidgets: [
        { key: "stage_count", label: "Klişe Bekleyen", config: { stageKey: "cliche" } },
        { key: "stage_count", label: "Baskı & Kesimde", config: { stageKey: "printing" } },
        { key: "low_stock_count", label: "Kritik Levha", config: {} },
        { key: "monthly_collections", label: "Aylık Tahsilat", config: {} },
      ],
      inventoryMode: "recipe_bom",
    },
  },

  glass_mirror_workshop: {
    key: "glass_mirror_workshop",
    category: "İmalat & Atölye",
    title: "Cam, Ayna & Duşakabin Atölyesi",
    shortDesc: "Temperli cam, ısıcam, LED ayna ve özel ölçü duşakabin imalat & montaj",
    samplePrompt:
      "Özel ölçü duşakabin, LED'li dekoratif ayna, masa camı ve vitrin camı kesim ve montajı yapıyoruz.",
    blueprint: {
      schemaVersion: "1.0",
      sectorKey: "glass_mirror_workshop",
      displayName: "Cam, Ayna & Duşakabin Atölyesi",
      businessModel: ["custom_manufacturing", "installation"],
      confidence: 0.96,
      terminology: {
        customer: "Müşteri",
        workOrder: "Cam / Duşakabin İşi",
        catalogItem: "Cam & Profil",
        quote: "Ölçü Teklifi",
      },
      enabledModules: ["customers", "quotes", "work_orders", "inventory", "finance", "tracking_link"],
      navigation: [
        { key: "dashboard", label: "Özet Panel", module: "core" },
        { key: "customers", label: "Müşteriler", module: "customers" },
        { key: "quotes", label: "Teklifler", module: "quotes" },
        { key: "work_orders", label: "Kesim & Montaj", module: "work_orders" },
        { key: "inventory", label: "Cam & Aksesuar", module: "inventory" },
        { key: "finance", label: "Kasa & Cari", module: "finance" },
      ],
      workflowStages: [
        { key: "measured", label: "Ölçü Alındı", order: 1, isTerminal: false, triggersStockDeduction: false },
        { key: "cutting", label: "Kesim & Rodaj", order: 2, isTerminal: false, triggersStockDeduction: true },
        { key: "tempering", label: "Temper / Fırın", order: 3, isTerminal: false, triggersStockDeduction: false },
        { key: "install", label: "Montajda", order: 4, isTerminal: false, triggersStockDeduction: false },
        { key: "done", label: "Teslim Edildi", order: 5, isTerminal: true, triggersStockDeduction: false },
      ],
      customFields: {
        work_orders: [
          { key: "glass_product", label: "Ürün Tipi", type: "select", required: true, options: ["Duşakabin", "LED Ayna", "Isıcam / Pencere", "Vitrin / Ofis Bölme", "Masa / Sehpa Camı"] },
          { key: "thickness_mm", label: "Cam Kalınlığı", type: "select", required: true, options: ["4 mm", "5 mm", "6 mm Temperli", "8 mm Temperli", "10 mm Lamine"] },
          { key: "dimensions", label: "Ölçü (En × Boy cm)", type: "text", required: true },
          { key: "profile_color", label: "Profil Rengi", type: "text", required: false, placeholder: "Örn. Mat Siyah / Krom / Gold" },
        ],
        customers: [],
      },
      customEntities: [
        {
          key: "glass_specs",
          label: "Ölçü & Şablon Kayıtları",
          singularLabel: "Şablon",
          description: "Özel açılı duşakabin ve ayna şablon kayıtları",
          fields: [
            { key: "area_m2", label: "Toplam m²", type: "number", required: true },
            { key: "notes", label: "Rodaj / Delik Notu", type: "text", required: false },
          ],
        },
      ],
      dashboardWidgets: [
        { key: "stage_count", label: "Ölçü Alınan", config: { stageKey: "measured" } },
        { key: "stage_count", label: "Kesim & Temperde", config: { stageKey: "cutting" } },
        { key: "low_stock_count", label: "Kritik Stok", config: {} },
        { key: "monthly_collections", label: "Aylık Tahsilat", config: {} },
      ],
      inventoryMode: "parts_consumption",
    },
  },

  jewelry_goldsmith_workshop: {
    key: "jewelry_goldsmith_workshop",
    category: "İmalat & Atölye",
    title: "Kuyumculuk & Takı Atölyesi",
    shortDesc: "Özel tasarım yüzük/kolye üretimi, gram-ayar takibi ve tamir işleri",
    samplePrompt:
      "Özel tasarım altın ve pırlanta takı üretimi, yüzük küçültme/büyütme ve tamir işleri yapıyoruz.",
    blueprint: {
      schemaVersion: "1.0",
      sectorKey: "jewelry_goldsmith_workshop",
      displayName: "Kuyumculuk & Takı Atölyesi",
      businessModel: ["custom_manufacturing", "repair_service"],
      confidence: 0.95,
      terminology: {
        customer: "Müşteri / Kuyumcu",
        workOrder: "Atölye İşi",
        catalogItem: "Taş & Hammadde",
        quote: "İşçilik Teklifi",
      },
      enabledModules: ["customers", "quotes", "work_orders", "inventory", "finance", "tracking_link"],
      navigation: [
        { key: "dashboard", label: "Özet Panel", module: "core" },
        { key: "customers", label: "Müşteriler", module: "customers" },
        { key: "quotes", label: "Teklifler", module: "quotes" },
        { key: "work_orders", label: "Takı İşleri", module: "work_orders" },
        { key: "inventory", label: "Taş & Malzeme", module: "inventory" },
        { key: "finance", label: "Kasa & Cari", module: "finance" },
      ],
      workflowStages: [
        { key: "received", label: "Teslim Alındı", order: 1, isTerminal: false, triggersStockDeduction: false },
        { key: "casting", label: "Döküm & Sadekar", order: 2, isTerminal: false, triggersStockDeduction: true },
        { key: "setting", label: "Mıhlama & Cila", order: 3, isTerminal: false, triggersStockDeduction: false },
        { key: "ready", label: "Teslime Hazır", order: 4, isTerminal: true, triggersStockDeduction: false },
      ],
      customFields: {
        work_orders: [
          { key: "metal_karat", label: "Maden & Ayar", type: "select", required: true, options: ["14 Ayar Altın", "18 Ayar Altın", "22 Ayar Altın", "925 Gümüş", "Platin"] },
          { key: "gram_weight", label: "Ağırlık (Gram)", type: "number", required: false },
          { key: "ring_size", label: "Ölçü / Boy", type: "text", required: false, placeholder: "Örn. 14 Numara / 45 cm" },
          { key: "stone_info", label: "Taş / Karat Bilgisi", type: "text", required: false },
        ],
        customers: [],
      },
      customEntities: [
        {
          key: "stone_certificates",
          label: "Sertifika & Karat Kayıtları",
          singularLabel: "Sertifika",
          description: "GIA / HRD pırlanta ve değerli taş sertifika takibi",
          fields: [
            { key: "cert_no", label: "Sertifika No", type: "text", required: true },
            { key: "carat", label: "Karat", type: "text", required: true },
          ],
        },
      ],
      dashboardWidgets: [
        { key: "stage_count", label: "Atölyede Bekleyen", config: { stageKey: "received" } },
        { key: "stage_count", label: "Mıhlama & Cilada", config: { stageKey: "setting" } },
        { key: "open_quotes_total", label: "Açık Teklifler", config: {} },
        { key: "monthly_collections", label: "Aylık Tahsilat", config: {} },
      ],
      inventoryMode: "parts_consumption",
    },
  },

  shoe_leather_workshop: {
    key: "shoe_leather_workshop",
    category: "İmalat & Atölye",
    title: "Ayakkabı, Çanta & Saraciye",
    shortDesc: "Deri kesim, saya dikim, taban montajı ve toptan/butik parti takibi",
    samplePrompt:
      "El yapımı hakiki deri ayakkabı ve çanta imalatı yapıyoruz; model kesim, saya ve montaj aşamalarını takip ediyoruz.",
    blueprint: {
      schemaVersion: "1.0",
      sectorKey: "shoe_leather_workshop",
      displayName: "Ayakkabı, Çanta & Saraciye Atölyesi",
      businessModel: ["series_manufacturing", "custom_manufacturing"],
      confidence: 0.95,
      terminology: {
        customer: "Müşteri / Mağaza",
        workOrder: "İmalat Partisi",
        catalogItem: "Deri & Aksesuar",
        quote: "Model Teklifi",
      },
      enabledModules: ["customers", "quotes", "work_orders", "inventory", "finance", "tracking_link"],
      navigation: [
        { key: "dashboard", label: "Özet Panel", module: "core" },
        { key: "customers", label: "Müşteriler", module: "customers" },
        { key: "quotes", label: "Teklifler", module: "quotes" },
        { key: "work_orders", label: "Üretim Partileri", module: "work_orders" },
        { key: "inventory", label: "Deri & Taban", module: "inventory" },
        { key: "finance", label: "Cari & Tahsilat", module: "finance" },
      ],
      workflowStages: [
        { key: "cutting", label: "Kesim", order: 1, isTerminal: false, triggersStockDeduction: true },
        { key: "stitching", label: "Saya / Dikim", order: 2, isTerminal: false, triggersStockDeduction: false },
        { key: "lasting", label: "Fora & Montaj", order: 3, isTerminal: false, triggersStockDeduction: false },
        { key: "boxed", label: "Kutulama & Sevk", order: 4, isTerminal: true, triggersStockDeduction: false },
      ],
      customFields: {
        work_orders: [
          { key: "model_code", label: "Model / Kalıp Kodu", type: "text", required: true },
          { key: "leather_type", label: "Deri / Renk", type: "text", required: true, placeholder: "Örn. Taba Dana Derisi" },
          { key: "size_assortment", label: "Numara Asortisi", type: "text", required: false, placeholder: "Örn. 40-44 (12 Çift)" },
        ],
        customers: [],
      },
      customEntities: [
        {
          key: "shoe_lasts",
          label: "Kalıp & Model Kartları",
          singularLabel: "Kalıp",
          description: "Kayıtlı ayakkabı/çanta kalıpları ve taban eşleşmeleri",
          fields: [
            { key: "last_no", label: "Kalıp No", type: "text", required: true },
            { key: "sole_type", label: "Taban Tipi", type: "text", required: false },
          ],
        },
      ],
      dashboardWidgets: [
        { key: "stage_count", label: "Kesimde", config: { stageKey: "cutting" } },
        { key: "stage_count", label: "Saya & Montajda", config: { stageKey: "stitching" } },
        { key: "low_stock_count", label: "Kritik Deri/Taban", config: {} },
        { key: "monthly_collections", label: "Aylık Tahsilat", config: {} },
      ],
      inventoryMode: "recipe_bom",
    },
  },

  plastic_injection_mold: {
    key: "plastic_injection_mold",
    category: "İmalat & Atölye",
    title: "Plastik Enjeksiyon & Kalıp",
    shortDesc: "Kalıp bağlama, hammadde granül sarfı, baskı adedi ve fire takibi",
    samplePrompt:
      "Fason plastik enjeksiyon baskı ve çelik kalıp üretimi yapıyoruz; makine, kalıp ve granül stoğunu takip ediyoruz.",
    blueprint: {
      schemaVersion: "1.0",
      sectorKey: "plastic_injection_mold",
      displayName: "Plastik Enjeksiyon & Kalıp İmalatı",
      businessModel: ["series_manufacturing", "custom_manufacturing"],
      confidence: 0.95,
      terminology: {
        customer: "Müşteri Firma",
        workOrder: "Baskı İş Emri",
        catalogItem: "Granül & Boya",
        quote: "Baskı Teklifi",
      },
      enabledModules: ["customers", "quotes", "work_orders", "inventory", "finance", "tracking_link"],
      navigation: [
        { key: "dashboard", label: "Özet Panel", module: "core" },
        { key: "customers", label: "Müşteriler", module: "customers" },
        { key: "quotes", label: "Teklifler", module: "quotes" },
        { key: "work_orders", label: "Baskı Emirleri", module: "work_orders" },
        { key: "inventory", label: "Hammadde Granül", module: "inventory" },
        { key: "finance", label: "Cari & Tahsilat", module: "finance" },
      ],
      workflowStages: [
        { key: "planned", label: "Kalıp Planlandı", order: 1, isTerminal: false, triggersStockDeduction: false },
        { key: "molding", label: "Baskıda", order: 2, isTerminal: false, triggersStockDeduction: true },
        { key: "qc", label: "Kalite Kontrol", order: 3, isTerminal: false, triggersStockDeduction: false },
        { key: "shipped", label: "Sevk Edildi", order: 4, isTerminal: true, triggersStockDeduction: false },
      ],
      customFields: {
        work_orders: [
          { key: "mold_code", label: "Kalıp Kodu", type: "text", required: true },
          { key: "resin_type", label: "Hammadde Türü", type: "select", required: true, options: ["PP", "ABS", "PE / HDPE", "PVC", "Polikarbon (PC)", "Naylon (PA6)"] },
          { key: "target_qty", label: "Hedef Baskı Adedi", type: "number", required: true },
          { key: "part_weight_g", label: "Parça Gramajı (g)", type: "number", required: false },
        ],
        customers: [],
      },
      customEntities: [
        {
          key: "molds",
          label: "Kalıp Envanteri",
          singularLabel: "Kalıp",
          description: "Müşteri ve firma kalıpları, göz sayısı ve tonaj gereksinimi",
          fields: [
            { key: "cavities", label: "Göz Sayısı", type: "number", required: true },
            { key: "tonnage", label: "Makine Tonajı", type: "text", required: false },
          ],
        },
      ],
      dashboardWidgets: [
        { key: "stage_count", label: "Planlanan", config: { stageKey: "planned" } },
        { key: "stage_count", label: "Baskıda", config: { stageKey: "molding" } },
        { key: "low_stock_count", label: "Kritik Granül", config: {} },
        { key: "monthly_collections", label: "Aylık Ciro", config: {} },
      ],
      inventoryMode: "recipe_bom",
    },
  },

  kitchen_industrial_stainless: {
    key: "kitchen_industrial_stainless",
    category: "İmalat & Atölye",
    title: "Endüstriyel Mutfak & Paslanmaz",
    shortDesc: "Restoran/otel krom tezgah, davlumbaz, soğuk oda imalat ve kurulumu",
    samplePrompt:
      "Restoran ve oteller için 304 paslanmaz krom tezgah, davlumbaz ve endüstriyel mutfak kurulumu yapıyoruz.",
    blueprint: {
      schemaVersion: "1.0",
      sectorKey: "kitchen_industrial_stainless",
      displayName: "Endüstriyel Mutfak & Paslanmaz İmalat",
      businessModel: ["custom_manufacturing", "installation"],
      confidence: 0.95,
      terminology: {
        customer: "İşletme / Restoran",
        workOrder: "Proje Siparişi",
        catalogItem: "Paslanmaz & Ekipman",
        quote: "Proje Teklifi",
      },
      enabledModules: ["customers", "quotes", "work_orders", "inventory", "finance", "tracking_link"],
      navigation: [
        { key: "dashboard", label: "Özet Panel", module: "core" },
        { key: "customers", label: "Müşteriler", module: "customers" },
        { key: "quotes", label: "Proje Teklifleri", module: "quotes" },
        { key: "work_orders", label: "İmalat & Kurulum", module: "work_orders" },
        { key: "inventory", label: "Krom & Cihazlar", module: "inventory" },
        { key: "finance", label: "Cari & Tahsilat", module: "finance" },
      ],
      workflowStages: [
        { key: "layout", label: "Keşif & Yerleşim", order: 1, isTerminal: false, triggersStockDeduction: false },
        { key: "welding", label: "Büküm & Argon Kaynak", order: 2, isTerminal: false, triggersStockDeduction: true },
        { key: "install", label: "Sahada Kurulum", order: 3, isTerminal: false, triggersStockDeduction: false },
        { key: "delivered", label: "Devreye Alındı", order: 4, isTerminal: true, triggersStockDeduction: false },
      ],
      customFields: {
        work_orders: [
          { key: "steel_grade", label: "Paslanmaz Kalite", type: "select", required: true, options: ["304 Paslanmaz", "430 Paslanmaz", "Galvaniz"] },
          { key: "equipment_scope", label: "Kapsam", type: "text", required: true, placeholder: "Örn. 3m Davlumbaz + 2 Çalışma Tezgahı" },
          { key: "site_address", label: "Kurulum Adresi", type: "textarea", required: false },
        ],
        customers: [],
      },
      customEntities: [
        {
          key: "kitchen_projects",
          label: "Mutfak Proje Dosyaları",
          singularLabel: "Proje",
          description: "Anahtar teslim kafe, restoran ve otel mutfak projeleri",
          fields: [
            { key: "venue_type", label: "Mekan Türü", type: "text", required: true },
            { key: "power_spec", label: "Elektrik / Gaz Altyapısı", type: "text", required: false },
          ],
        },
      ],
      dashboardWidgets: [
        { key: "stage_count", label: "Keşifte", config: { stageKey: "layout" } },
        { key: "stage_count", label: "İmalatta", config: { stageKey: "welding" } },
        { key: "low_stock_count", label: "Kritik Stok", config: {} },
        { key: "monthly_collections", label: "Aylık Tahsilat", config: {} },
      ],
      inventoryMode: "recipe_bom",
    },
  },

  hvac_chiller_ventilation: {
    key: "hvac_chiller_ventilation",
    category: "Servis & Saha",
    title: "Klima, VRF & Havalandırma Servisi",
    shortDesc: "Split/VRF klima montajı, periyodik gaz-filtre bakımı ve soğuk hava deposu",
    samplePrompt:
      "VRF klima sistemleri, soğuk hava deposu ve havalandırma kanalı kurulumu ile periyodik bakım hizmeti veriyoruz.",
    blueprint: {
      schemaVersion: "1.0",
      sectorKey: "hvac_chiller_ventilation",
      displayName: "Klima, VRF & Havalandırma Servisi",
      businessModel: ["field_service", "installation"],
      confidence: 0.96,
      terminology: {
        customer: "Müşteri / Bina",
        workOrder: "Servis / Montaj",
        catalogItem: "Cihaz & Gaz Stoğu",
        quote: "Keşif Teklifi",
      },
      enabledModules: ["customers", "quotes", "work_orders", "inventory", "finance", "tracking_link"],
      navigation: [
        { key: "dashboard", label: "Özet Panel", module: "core" },
        { key: "customers", label: "Müşteriler", module: "customers" },
        { key: "quotes", label: "Teklifler", module: "quotes" },
        { key: "work_orders", label: "Servis & Montaj", module: "work_orders" },
        { key: "inventory", label: "Yedek Parça & Gaz", module: "inventory" },
        { key: "finance", label: "Kasa & Cari", module: "finance" },
      ],
      workflowStages: [
        { key: "scheduled", label: "Randevu Alındı", order: 1, isTerminal: false, triggersStockDeduction: false },
        { key: "onsite", label: "Ekip Sahada", order: 2, isTerminal: false, triggersStockDeduction: true },
        { key: "testing", label: "Basınç & Gaz Testi", order: 3, isTerminal: false, triggersStockDeduction: false },
        { key: "completed", label: "Tamamlandı", order: 4, isTerminal: true, triggersStockDeduction: false },
      ],
      customFields: {
        work_orders: [
          { key: "hvac_type", label: "Sistem Türü", type: "select", required: true, options: ["Split Klima", "VRF / VRV", "Chiller", "Soğuk Hava Deposu", "Havalandırma Kanalı"] },
          { key: "btu_capacity", label: "Kapasite (BTU / kW)", type: "text", required: false, placeholder: "Örn. 24.000 BTU" },
          { key: "gas_type", label: "Soğutucu Gaz", type: "select", required: false, options: ["R32", "R410A", "R404A", "R134a"] },
        ],
        customers: [],
      },
      customEntities: [
        {
          key: "hvac_units",
          label: "Cihaz & Bakım Kartları",
          singularLabel: "Cihaz",
          description: "Kurulu klima ve soğutma ünitelerinin seri no ve bakım geçmişi",
          fields: [
            { key: "brand_model", label: "Marka / Model", type: "text", required: true },
            { key: "next_service", label: "Sonraki Bakım", type: "date", required: false },
          ],
        },
      ],
      dashboardWidgets: [
        { key: "stage_count", label: "Randevular", config: { stageKey: "scheduled" } },
        { key: "stage_count", label: "Sahadaki Ekipler", config: { stageKey: "onsite" } },
        { key: "low_stock_count", label: "Kritik Parça", config: {} },
        { key: "monthly_collections", label: "Aylık Tahsilat", config: {} },
      ],
      inventoryMode: "parts_consumption",
    },
  },

  auto_body_paint_shop: {
    key: "auto_body_paint_shop",
    category: "Servis & Saha",
    title: "Oto Kaporta, Boya & Hasar",
    shortDesc: "Sigorta/kasko dosya takibi, göçük onarım, fırın boya ve araç teslimi",
    samplePrompt:
      "Oto kaporta, boyasız göçük düzeltme, fırın boya ve kasko/sigorta hasar dosyası yönetimi yapıyoruz.",
    blueprint: {
      schemaVersion: "1.0",
      sectorKey: "auto_body_paint_shop",
      displayName: "Oto Kaporta, Boya & Hasar Onarım",
      businessModel: ["repair_service"],
      confidence: 0.96,
      terminology: {
        customer: "Araç Sahibi",
        workOrder: "Hasar Dosyası",
        catalogItem: "Parça & Boya",
        quote: "Ekspertiz Teklifi",
      },
      enabledModules: ["customers", "quotes", "work_orders", "inventory", "finance", "tracking_link"],
      navigation: [
        { key: "dashboard", label: "Özet Panel", module: "core" },
        { key: "customers", label: "Müşteriler", module: "customers" },
        { key: "quotes", label: "Hasar Teklifleri", module: "quotes" },
        { key: "work_orders", label: "Kaporta & Boya", module: "work_orders" },
        { key: "inventory", label: "Boya & Parça", module: "inventory" },
        { key: "finance", label: "Kasa & Sigorta", module: "finance" },
      ],
      workflowStages: [
        { key: "expertise", label: "Ekspertiz & Dosya", order: 1, isTerminal: false, triggersStockDeduction: false },
        { key: "bodywork", label: "Kaporta & Düzeltme", order: 2, isTerminal: false, triggersStockDeduction: true },
        { key: "painting", label: "Astar & Fırın Boya", order: 3, isTerminal: false, triggersStockDeduction: false },
        { key: "polish", label: "Montaj & Pasta Cila", order: 4, isTerminal: false, triggersStockDeduction: false },
        { key: "delivered", label: "Teslim Edildi", order: 5, isTerminal: true, triggersStockDeduction: false },
      ],
      customFields: {
        work_orders: [
          { key: "plate_no", label: "Araç Plakası", type: "text", required: true, placeholder: "34 ABC 123" },
          { key: "paint_code", label: "Boya Renk Kodu", type: "text", required: false },
          { key: "insurance_co", label: "Sigorta / Kasko Şirketi", type: "text", required: false, placeholder: "Örn. Allianz / Özel Ödeme" },
          { key: "file_no", label: "Hasar Dosya No", type: "text", required: false },
        ],
        customers: [],
      },
      customEntities: [
        {
          key: "damage_files",
          label: "Sigorta Dosyaları",
          singularLabel: "Dosya",
          description: "Eksper iletişim bilgileri ve sigorta ödeme durumu",
          fields: [
            { key: "expert_name", label: "Eksper Adı", type: "text", required: true },
            { key: "approved_amount", label: "Onaylı Tutar (₺)", type: "currency", required: false },
          ],
        },
      ],
      dashboardWidgets: [
        { key: "stage_count", label: "Ekspertiz Bekleyen", config: { stageKey: "expertise" } },
        { key: "stage_count", label: "Fırın Boyada", config: { stageKey: "painting" } },
        { key: "low_stock_count", label: "Kritik Boya/Parça", config: {} },
        { key: "monthly_collections", label: "Aylık Tahsilat", config: {} },
      ],
      inventoryMode: "parts_consumption",
    },
  },

  motorcycle_ebike_service: {
    key: "motorcycle_ebike_service",
    category: "Servis & Saha",
    title: "Motosiklet & Scooter Servisi",
    shortDesc: "Motosiklet bakım, kurye filo servisi, elektrikli scooter pil ve parça takibi",
    samplePrompt:
      "Motosiklet periyodik bakım, kurye motorları onarımı ve elektrikli scooter tamir servisi yapıyoruz.",
    blueprint: {
      schemaVersion: "1.0",
      sectorKey: "motorcycle_ebike_service",
      displayName: "Motosiklet, Scooter & Bisiklet Servisi",
      businessModel: ["repair_service", "sales"],
      confidence: 0.95,
      terminology: {
        customer: "Müşteri / Filo",
        workOrder: "Servis Fişi",
        catalogItem: "Yedek Parça",
        quote: "Bakım Teklifi",
      },
      enabledModules: ["customers", "quotes", "work_orders", "inventory", "finance", "tracking_link"],
      navigation: [
        { key: "dashboard", label: "Özet Panel", module: "core" },
        { key: "customers", label: "Müşteriler", module: "customers" },
        { key: "quotes", label: "Teklifler", module: "quotes" },
        { key: "work_orders", label: "Servis İşleri", module: "work_orders" },
        { key: "inventory", label: "Yedek Parça", module: "inventory" },
        { key: "finance", label: "Kasa & Cari", module: "finance" },
      ],
      workflowStages: [
        { key: "checkin", label: "Motor Kabul", order: 1, isTerminal: false, triggersStockDeduction: false },
        { key: "repair", label: "Bakım & Onarım", order: 2, isTerminal: false, triggersStockDeduction: true },
        { key: "test_ride", label: "Test & Kontrol", order: 3, isTerminal: false, triggersStockDeduction: false },
        { key: "delivered", label: "Teslim Edildi", order: 4, isTerminal: true, triggersStockDeduction: false },
      ],
      customFields: {
        work_orders: [
          { key: "plate_or_serial", label: "Plaka / Şasi No", type: "text", required: true },
          { key: "brand_model", label: "Marka / Model", type: "text", required: true, placeholder: "Örn. Honda PCX 125 / Yamaha NMAX" },
          { key: "km", label: "Kilometre", type: "number", required: false },
        ],
        customers: [],
      },
      customEntities: [
        {
          key: "bikes",
          label: "Kayıtlı Motorlar",
          singularLabel: "Motosiklet",
          description: "Müşteri ve kurye filo motosiklet kayıtları",
          fields: [
            { key: "plate", label: "Plaka", type: "text", required: true },
            { key: "model", label: "Marka / Model", type: "text", required: true },
          ],
        },
      ],
      dashboardWidgets: [
        { key: "stage_count", label: "Kabul Bekleyen", config: { stageKey: "checkin" } },
        { key: "stage_count", label: "Tezgahta", config: { stageKey: "repair" } },
        { key: "low_stock_count", label: "Kritik Parça", config: {} },
        { key: "monthly_collections", label: "Aylık Tahsilat", config: {} },
      ],
      inventoryMode: "parts_consumption",
    },
  },

  boat_marine_maintenance: {
    key: "boat_marine_maintenance",
    category: "Servis & Saha",
    title: "Yat, Tekne & Marin Servisi",
    shortDesc: "Kara bakım, zehirli boya, tekne motoru revizyonu ve marina iş takibi",
    samplePrompt:
      "Yat ve teknelerin kara bakımı, zehirli boya uygulaması, marin motor ve elektrik bakım işlerini yapıyoruz.",
    blueprint: {
      schemaVersion: "1.0",
      sectorKey: "boat_marine_maintenance",
      displayName: "Yat, Tekne Bakım & Marin Servisi",
      businessModel: ["field_service", "repair_service"],
      confidence: 0.95,
      terminology: {
        customer: "Tekne Sahibi / Kaptan",
        workOrder: "Tekne İş Emri",
        catalogItem: "Marin Malzeme",
        quote: "Bakım Teklifi",
      },
      enabledModules: ["customers", "quotes", "work_orders", "inventory", "finance", "tracking_link"],
      navigation: [
        { key: "dashboard", label: "Özet Panel", module: "core" },
        { key: "customers", label: "Tekne Sahipleri", module: "customers" },
        { key: "quotes", label: "Teklifler", module: "quotes" },
        { key: "work_orders", label: "Bakım İşleri", module: "work_orders" },
        { key: "inventory", label: "Marin Parça", module: "inventory" },
        { key: "finance", label: "Cari & Tahsilat", module: "finance" },
      ],
      workflowStages: [
        { key: "survey", label: "Sörvey & Tespit", order: 1, isTerminal: false, triggersStockDeduction: false },
        { key: "haulout", label: "Kara / Tersane İşlemi", order: 2, isTerminal: false, triggersStockDeduction: true },
        { key: "sea_trial", label: "Deniz Testi", order: 3, isTerminal: false, triggersStockDeduction: false },
        { key: "delivered", label: "Teslim Edildi", order: 4, isTerminal: true, triggersStockDeduction: false },
      ],
      customFields: {
        work_orders: [
          { key: "boat_name", label: "Tekne Adı & Boy (m)", type: "text", required: true, placeholder: "Örn. M/Y Ege — 14m" },
          { key: "marina", label: "Marina / Çekek Yeri", type: "text", required: true },
          { key: "engine_hours", label: "Motor Saati", type: "number", required: false },
        ],
        customers: [],
      },
      customEntities: [
        {
          key: "vessels",
          label: "Tekne Kartları",
          singularLabel: "Tekne",
          description: "Kayıtlı yat ve teknelerin motor, boy ve marina bilgileri",
          fields: [
            { key: "vessel_name", label: "Tekne Adı", type: "text", required: true },
            { key: "engine_brand", label: "Motor Marka", type: "text", required: false },
          ],
        },
      ],
      dashboardWidgets: [
        { key: "stage_count", label: "Sörveyde", config: { stageKey: "survey" } },
        { key: "stage_count", label: "Bakımda", config: { stageKey: "haulout" } },
        { key: "low_stock_count", label: "Kritik Malzeme", config: {} },
        { key: "monthly_collections", label: "Aylık Tahsilat", config: {} },
      ],
      inventoryMode: "parts_consumption",
    },
  },

  forklift_generator_service: {
    key: "forklift_generator_service",
    category: "Servis & Saha",
    title: "Forklift, Jeneratör & İş Makinesi",
    shortDesc: "Saha arıza müdahale, saatlik periyodik bakım, kiralama ve yedek parça",
    samplePrompt:
      "Fabrikalardaki forklift, istif makinesi ve dizel jeneratörlerin periyodik bakım ve arıza servisini yapıyoruz.",
    blueprint: {
      schemaVersion: "1.0",
      sectorKey: "forklift_generator_service",
      displayName: "Forklift, Jeneratör & İş Makinesi Servisi",
      businessModel: ["field_service", "repair_service"],
      confidence: 0.96,
      terminology: {
        customer: "Fabrika / Firma",
        workOrder: "Servis Formu",
        catalogItem: "Yedek Parça & Yağ",
        quote: "Servis Teklifi",
      },
      enabledModules: ["customers", "quotes", "work_orders", "inventory", "finance", "tracking_link"],
      navigation: [
        { key: "dashboard", label: "Özet Panel", module: "core" },
        { key: "customers", label: "Firmalar", module: "customers" },
        { key: "quotes", label: "Teklifler", module: "quotes" },
        { key: "work_orders", label: "Saha Servisleri", module: "work_orders" },
        { key: "inventory", label: "Parça & Filtre", module: "inventory" },
        { key: "finance", label: "Cari & Tahsilat", module: "finance" },
      ],
      workflowStages: [
        { key: "reported", label: "Arıza Bildirimi", order: 1, isTerminal: false, triggersStockDeduction: false },
        { key: "onsite", label: "Sahada Müdahale", order: 2, isTerminal: false, triggersStockDeduction: true },
        { key: "parts_wait", label: "Parça Bekliyor", order: 3, isTerminal: false, triggersStockDeduction: false },
        { key: "closed", label: "Çalışır Teslim", order: 4, isTerminal: true, triggersStockDeduction: false },
      ],
      customFields: {
        work_orders: [
          { key: "machine_type", label: "Makine Türü", type: "select", required: true, options: ["Dizel Forklift", "Akülü Forklift", "Dizel Jeneratör", "Manlift / Platform", "Kompresör"] },
          { key: "serial_no", label: "Makine Seri No", type: "text", required: true },
          { key: "working_hours", label: "Çalışma Saati", type: "number", required: false },
        ],
        customers: [],
      },
      customEntities: [
        {
          key: "machines",
          label: "Makine Parkı",
          singularLabel: "Makine",
          description: "Bakım anlaşmalı forklift ve jeneratör envanteri",
          fields: [
            { key: "brand_model", label: "Marka / Model", type: "text", required: true },
            { key: "serial_no", label: "Seri No", type: "text", required: true },
          ],
        },
      ],
      dashboardWidgets: [
        { key: "stage_count", label: "Açık Arızalar", config: { stageKey: "reported" } },
        { key: "stage_count", label: "Sahada", config: { stageKey: "onsite" } },
        { key: "low_stock_count", label: "Kritik Parça", config: {} },
        { key: "monthly_collections", label: "Aylık Tahsilat", config: {} },
      ],
      inventoryMode: "parts_consumption",
    },
  },

  locksmith_auto_key: {
    key: "locksmith_auto_key",
    category: "Servis & Saha",
    title: "Çilingir & Oto Anahtar Servisi",
    shortDesc: "Acil kapı açma, yedek oto anahtarı, immobilizer kodlama ve kilit değişimi",
    samplePrompt:
      "7/24 çilingir, yedek oto anahtar kopyalama, kumanda tamiri ve akıllı kilit montajı yapıyoruz.",
    blueprint: {
      schemaVersion: "1.0",
      sectorKey: "locksmith_auto_key",
      displayName: "Çilingir, Oto Anahtar & İmmobilizer Servisi",
      businessModel: ["field_service", "repair_service"],
      confidence: 0.95,
      terminology: {
        customer: "Müşteri",
        workOrder: "Servis Çağrısı",
        catalogItem: "Kilit & Kumanda",
        quote: "Fiyat Teklifi",
      },
      enabledModules: ["customers", "quotes", "work_orders", "inventory", "finance", "tracking_link"],
      navigation: [
        { key: "dashboard", label: "Özet Panel", module: "core" },
        { key: "customers", label: "Müşteriler", module: "customers" },
        { key: "quotes", label: "Teklifler", module: "quotes" },
        { key: "work_orders", label: "Çağrı & İşler", module: "work_orders" },
        { key: "inventory", label: "Kumanda & Kilit", module: "inventory" },
        { key: "finance", label: "Günlük Kasa", module: "finance" },
      ],
      workflowStages: [
        { key: "call", label: "Çağrı Geldi", order: 1, isTerminal: false, triggersStockDeduction: false },
        { key: "working", label: "İşlemde", order: 2, isTerminal: false, triggersStockDeduction: true },
        { key: "done", label: "Tamamlandı", order: 3, isTerminal: true, triggersStockDeduction: false },
      ],
      customFields: {
        work_orders: [
          { key: "service_type", label: "İşlem Türü", type: "select", required: true, options: ["Yedek Oto Anahtar", "Kayıp Anahtar Kodlama", "Acil Kapı Açma", "Akıllı Kilit Montajı", "Kumanda Kabı / Pil"] },
          { key: "vehicle_or_door", label: "Araç Modeli / Kapı Tipi", type: "text", required: false },
          { key: "address", label: "Konum / Adres", type: "text", required: false },
        ],
        customers: [],
      },
      customEntities: [
        {
          key: "key_codes",
          label: "Anahtar & Çip Envanteri",
          singularLabel: "Çip / Anahtar",
          description: "Oto kumanda frekansları ve transponder çip stokları",
          fields: [
            { key: "chip_type", label: "Çip / Frekans", type: "text", required: true },
            { key: "compatible_brand", label: "Uyumlu Marka", type: "text", required: false },
          ],
        },
      ],
      dashboardWidgets: [
        { key: "stage_count", label: "Açık Çağrılar", config: { stageKey: "call" } },
        { key: "stage_count", label: "İşlemde", config: { stageKey: "working" } },
        { key: "low_stock_count", label: "Kritik Kumanda", config: {} },
        { key: "monthly_collections", label: "Aylık Tahsilat", config: {} },
      ],
      inventoryMode: "parts_consumption",
    },
  },

  natural_gas_heating: {
    key: "natural_gas_heating",
    category: "İnşaat & Taahhüt",
    title: "Doğalgaz & Mekanik Tesisat",
    shortDesc: "Kombi/petek tesisatı, yerden ısıtma, İGDAŞ/gaz dağıtım proje ve onay takibi",
    samplePrompt:
      "Daire ve bina içi doğalgaz tesisatı, yerden ısıtma, kombi montajı ve gaz açım proje takibi yapıyoruz.",
    blueprint: {
      schemaVersion: "1.0",
      sectorKey: "natural_gas_heating",
      displayName: "Doğalgaz, Kalorifer & Mekanik Tesisat",
      businessModel: ["installation", "field_service"],
      confidence: 0.96,
      terminology: {
        customer: "Müşteri / Bina",
        workOrder: "Tesisat Dosyası",
        catalogItem: "Kombi & Boru",
        quote: "Keşif Teklifi",
      },
      enabledModules: ["customers", "quotes", "work_orders", "inventory", "finance", "tracking_link"],
      navigation: [
        { key: "dashboard", label: "Özet Panel", module: "core" },
        { key: "customers", label: "Müşteriler", module: "customers" },
        { key: "quotes", label: "Keşif Teklifleri", module: "quotes" },
        { key: "work_orders", label: "Tesisat & Proje", module: "work_orders" },
        { key: "inventory", label: "Kombi & Malzeme", module: "inventory" },
        { key: "finance", label: "Cari & Tahsilat", module: "finance" },
      ],
      workflowStages: [
        { key: "survey", label: "Keşif & Proje Çizimi", order: 1, isTerminal: false, triggersStockDeduction: false },
        { key: "piping", label: "Tesisat & Montaj", order: 2, isTerminal: false, triggersStockDeduction: true },
        { key: "gas_approval", label: "Gaz Dağıtım Randevu", order: 3, isTerminal: false, triggersStockDeduction: false },
        { key: "opened", label: "Gaz Açıldı / Teslim", order: 4, isTerminal: true, triggersStockDeduction: false },
      ],
      customFields: {
        work_orders: [
          { key: "job_scope", label: "İş Kapsamı", type: "select", required: true, options: ["Kombi + Petek Tesisatı", "Yerden Isıtma", "Kombi Değişimi", "Bina Kolon Hattı", "Endüstriyel Kazan"] },
          { key: "subscription_no", label: "Tesisat / Sözleşme No", type: "text", required: false },
          { key: "combi_brand", label: "Kombi Marka / Model", type: "text", required: false },
        ],
        customers: [],
      },
      customEntities: [
        {
          key: "gas_projects",
          label: "Gaz Proje Dosyaları",
          singularLabel: "Proje Dosyası",
          description: "Dağıtım şirketi proje onay ve gaz açım randevu takibi",
          fields: [
            { key: "project_no", label: "Proje No", type: "text", required: true },
            { key: "appointment_date", label: "Gaz Açım Tarihi", type: "date", required: false },
          ],
        },
      ],
      dashboardWidgets: [
        { key: "stage_count", label: "Proje Aşamasında", config: { stageKey: "survey" } },
        { key: "stage_count", label: "Gaz Açım Bekleyen", config: { stageKey: "gas_approval" } },
        { key: "low_stock_count", label: "Kritik Malzeme", config: {} },
        { key: "monthly_collections", label: "Aylık Tahsilat", config: {} },
      ],
      inventoryMode: "parts_consumption",
    },
  },

  insulation_waterproofing: {
    key: "insulation_waterproofing",
    category: "İnşaat & Taahhüt",
    title: "Mantolama, Çatı & İzolasyon",
    shortDesc: "Dış cephe mantolama, çatı aktarımı, teras su yalıtımı m² ve hakediş takibi",
    samplePrompt:
      "Apartman dış cephe mantolama, çatı yenileme ve teras su yalıtımı uygulamaları yapıyoruz.",
    blueprint: {
      schemaVersion: "1.0",
      sectorKey: "insulation_waterproofing",
      displayName: "Mantolama, Çatı & Su İzolasyon",
      businessModel: ["installation", "field_service"],
      confidence: 0.95,
      terminology: {
        customer: "Site / Bina Yönetimi",
        workOrder: "Şantiye İşi",
        catalogItem: "Yalıtım Malzemesi",
        quote: "Metraj Teklifi",
      },
      enabledModules: ["customers", "quotes", "work_orders", "inventory", "finance", "tracking_link"],
      navigation: [
        { key: "dashboard", label: "Özet Panel", module: "core" },
        { key: "customers", label: "Siteler & Müşteriler", module: "customers" },
        { key: "quotes", label: "Metraj Teklifleri", module: "quotes" },
        { key: "work_orders", label: "Şantiyeler", module: "work_orders" },
        { key: "inventory", label: "Malzeme Stoğu", module: "inventory" },
        { key: "finance", label: "Hakediş & Tahsilat", module: "finance" },
      ],
      workflowStages: [
        { key: "survey", label: "Keşif & Metraj", order: 1, isTerminal: false, triggersStockDeduction: false },
        { key: "scaffold", label: "İskele & Hazırlık", order: 2, isTerminal: false, triggersStockDeduction: false },
        { key: "application", label: "Uygulama", order: 3, isTerminal: false, triggersStockDeduction: true },
        { key: "handover", label: "Teslim & Garanti", order: 4, isTerminal: true, triggersStockDeduction: false },
      ],
      customFields: {
        work_orders: [
          { key: "work_type", label: "Uygulama Türü", type: "select", required: true, options: ["Dış Cephe Mantolama", "Çatı Aktarım / Yenileme", "Teras Su Yalıtımı", "Temel Bohçalama", "Sprey Poliüretan"] },
          { key: "area_m2", label: "Toplam Alan (m²)", type: "number", required: true },
          { key: "warranty_years", label: "Garanti Süresi (Yıl)", type: "number", required: false },
        ],
        customers: [],
      },
      customEntities: [
        {
          key: "progress_payments",
          label: "Hakediş & Taksit Planı",
          singularLabel: "Hakediş",
          description: "Apartman ve site yönetimlerinden alınan aşamalı ödemeler",
          fields: [
            { key: "installment_no", label: "Hakediş / Taksit", type: "text", required: true },
            { key: "amount", label: "Tutar (₺)", type: "currency", required: true },
          ],
        },
      ],
      dashboardWidgets: [
        { key: "stage_count", label: "Keşifte", config: { stageKey: "survey" } },
        { key: "stage_count", label: "Aktif Şantiyeler", config: { stageKey: "application" } },
        { key: "low_stock_count", label: "Kritik Malzeme", config: {} },
        { key: "monthly_collections", label: "Aylık Tahsilat", config: {} },
      ],
      inventoryMode: "parts_consumption",
    },
  },

  drilling_borehole_pump: {
    key: "drilling_borehole_pump",
    category: "İnşaat & Taahhüt",
    title: "Sondaj, Su Kuyusu & Pompa",
    shortDesc: "Artezyen kuyu sondajı, metre takibi, dalgıç pompa ve hidrofor kurulumu",
    samplePrompt:
      "Tarım arazileri ve fabrikalar için su sondajı, kuyu temizliği ve dalgıç pompa montajı yapıyoruz.",
    blueprint: {
      schemaVersion: "1.0",
      sectorKey: "drilling_borehole_pump",
      displayName: "Sondaj, Su Kuyusu & Dalgıç Pompa",
      businessModel: ["field_service", "installation"],
      confidence: 0.95,
      terminology: {
        customer: "Müşteri / Çiftçi",
        workOrder: "Sondaj İşi",
        catalogItem: "Boru & Pompa",
        quote: "Metre Teklifi",
      },
      enabledModules: ["customers", "quotes", "work_orders", "inventory", "finance", "tracking_link"],
      navigation: [
        { key: "dashboard", label: "Özet Panel", module: "core" },
        { key: "customers", label: "Müşteriler", module: "customers" },
        { key: "quotes", label: "Teklifler", module: "quotes" },
        { key: "work_orders", label: "Sondaj İşleri", module: "work_orders" },
        { key: "inventory", label: "Boru & Pompa", module: "inventory" },
        { key: "finance", label: "Cari & Tahsilat", module: "finance" },
      ],
      workflowStages: [
        { key: "permit", label: "Etüt & DSİ İzin", order: 1, isTerminal: false, triggersStockDeduction: false },
        { key: "drilling", label: "Sondaj Delimi", order: 2, isTerminal: false, triggersStockDeduction: true },
        { key: "pump_install", label: "Pompa & Pano Montajı", order: 3, isTerminal: false, triggersStockDeduction: false },
        { key: "completed", label: "Su Teslimi", order: 4, isTerminal: true, triggersStockDeduction: false },
      ],
      customFields: {
        work_orders: [
          { key: "depth_m", label: "Hedef / Delinen Derinlik (m)", type: "number", required: true },
          { key: "parcel_info", label: "Köy / Ada / Parsel", type: "text", required: false },
          { key: "pump_hp", label: "Dalgıç Pompa Gücü (HP)", type: "text", required: false },
        ],
        customers: [],
      },
      customEntities: [
        {
          key: "well_logs",
          label: "Kuyu Teknik Kartları",
          singularLabel: "Kuyu Kartı",
          description: "Açılan kuyuların derinlik, debi ve pompa bilgileri",
          fields: [
            { key: "depth", label: "Derinlik (m)", type: "number", required: true },
            { key: "flow_rate", label: "Debi (lt/sn)", type: "text", required: false },
          ],
        },
      ],
      dashboardWidgets: [
        { key: "stage_count", label: "İzin & Etütte", config: { stageKey: "permit" } },
        { key: "stage_count", label: "Delimde", config: { stageKey: "drilling" } },
        { key: "low_stock_count", label: "Kritik Boru/Pompa", config: {} },
        { key: "monthly_collections", label: "Aylık Tahsilat", config: {} },
      ],
      inventoryMode: "parts_consumption",
    },
  },

  prefab_container_house: {
    key: "prefab_container_house",
    category: "İnşaat & Taahhüt",
    title: "Prefabrik, Konteyner & Tiny House",
    shortDesc: "Çelik karkas üretim, iç tesisat, vinçli nakliye ve saha kurulum takibi",
    samplePrompt:
      "Prefabrik ev, yaşam konteyneri ve tekerlekli tiny house üretip arsa üzerinde anahtar teslim kuruyoruz.",
    blueprint: {
      schemaVersion: "1.0",
      sectorKey: "prefab_container_house",
      displayName: "Prefabrik Ev, Konteyner & Tiny House",
      businessModel: ["custom_manufacturing", "installation"],
      confidence: 0.96,
      terminology: {
        customer: "Müşteri",
        workOrder: "Yapı Siparişi",
        catalogItem: "Panel & Profil",
        quote: "Proje Teklifi",
      },
      enabledModules: ["customers", "quotes", "work_orders", "inventory", "finance", "tracking_link"],
      navigation: [
        { key: "dashboard", label: "Özet Panel", module: "core" },
        { key: "customers", label: "Müşteriler", module: "customers" },
        { key: "quotes", label: "Teklifler", module: "quotes" },
        { key: "work_orders", label: "Üretim & Kurulum", module: "work_orders" },
        { key: "inventory", label: "Malzeme Stoğu", module: "inventory" },
        { key: "finance", label: "Cari & Tahsilat", module: "finance" },
      ],
      workflowStages: [
        { key: "design", label: "Plan & Ruhsat", order: 1, isTerminal: false, triggersStockDeduction: false },
        { key: "factory", label: "Fabrika İmalatı", order: 2, isTerminal: false, triggersStockDeduction: true },
        { key: "onsite", label: "Sevk & Saha Montajı", order: 3, isTerminal: false, triggersStockDeduction: false },
        { key: "handover", label: "Anahtar Teslim", order: 4, isTerminal: true, triggersStockDeduction: false },
      ],
      customFields: {
        work_orders: [
          { key: "structure_type", label: "Yapı Tipi", type: "select", required: true, options: ["Prefabrik Ev", "Hafif Çelik Villa", "Yaşam Konteyneri", "Tiny House", "Şantiye Ofisi"] },
          { key: "area_m2", label: "Alan (m²)", type: "number", required: true },
          { key: "site_city", label: "Kurulum İli / İlçesi", type: "text", required: true },
        ],
        customers: [],
      },
      customEntities: [
        {
          key: "floor_plans",
          label: "Hazır Plan & Modeller",
          singularLabel: "Model",
          description: "Standart m² ve oda planları",
          fields: [
            { key: "plan_name", label: "Plan Adı (Örn. 2+1 75m²)", type: "text", required: true },
            { key: "base_price", label: "Başlangıç Fiyatı (₺)", type: "currency", required: false },
          ],
        },
      ],
      dashboardWidgets: [
        { key: "stage_count", label: "Fabrikada", config: { stageKey: "factory" } },
        { key: "stage_count", label: "Saha Montajda", config: { stageKey: "onsite" } },
        { key: "low_stock_count", label: "Kritik Malzeme", config: {} },
        { key: "monthly_collections", label: "Aylık Tahsilat", config: {} },
      ],
      inventoryMode: "recipe_bom",
    },
  },

  dental_clinic_patient: {
    key: "dental_clinic_patient",
    category: "Özel Hizmet & Sağlık",
    title: "Diş Kliniği & Tedavi Takip",
    shortDesc: "Hasta tedavi planı, implant/protez aşamaları, randevu ve taksitli ödeme",
    samplePrompt:
      "Ağız ve diş sağlığı kliniğimizde hastaların implant, kanal, zirkonyum tedavi planlarını ve ödemelerini takip ediyoruz.",
    blueprint: {
      schemaVersion: "1.0",
      sectorKey: "dental_clinic_patient",
      displayName: "Diş Kliniği & Tedavi Takip",
      businessModel: ["field_service"],
      confidence: 0.96,
      terminology: {
        customer: "Hasta",
        workOrder: "Tedavi Planı",
        catalogItem: "Sarf & İmplant",
        quote: "Tedavi Teklifi",
      },
      enabledModules: ["customers", "quotes", "work_orders", "inventory", "finance", "tracking_link"],
      navigation: [
        { key: "dashboard", label: "Özet Panel", module: "core" },
        { key: "customers", label: "Hastalar", module: "customers" },
        { key: "quotes", label: "Tedavi Teklifleri", module: "quotes" },
        { key: "work_orders", label: "Tedavi Süreçleri", module: "work_orders" },
        { key: "inventory", label: "Klinik Sarf", module: "inventory" },
        { key: "finance", label: "Tahsilat & Taksit", module: "finance" },
      ],
      workflowStages: [
        { key: "exam", label: "Muayene & Röntgen", order: 1, isTerminal: false, triggersStockDeduction: false },
        { key: "treatment", label: "Tedavi Devam Ediyor", order: 2, isTerminal: false, triggersStockDeduction: true },
        { key: "lab_wait", label: "Laboratuvar / Prova", order: 3, isTerminal: false, triggersStockDeduction: false },
        { key: "completed", label: "Tedavi Tamamlandı", order: 4, isTerminal: true, triggersStockDeduction: false },
      ],
      customFields: {
        work_orders: [
          { key: "treatment_type", label: "Tedavi Türü", type: "select", required: true, options: ["İmplant", "Zirkonyum / Kaplama", "Ortodonti / Tel", "Kanal & Dolgu", "Diş Beyazlatma"] },
          { key: "tooth_numbers", label: "Diş Numaraları", type: "text", required: false, placeholder: "Örn. 14, 15, 16" },
          { key: "doctor_name", label: "Sorumlu Hekim", type: "text", required: false },
        ],
        customers: [],
      },
      customEntities: [
        {
          key: "patient_controls",
          label: "6 Aylık Kontrol Kartları",
          singularLabel: "Kontrol",
          description: "Periyodik diş taşı temizliği ve implant kontrol tarihleri",
          fields: [
            { key: "next_check", label: "Sonraki Kontrol", type: "date", required: true },
            { key: "note", label: "Hekim Notu", type: "text", required: false },
          ],
        },
      ],
      dashboardWidgets: [
        { key: "stage_count", label: "Muayenede", config: { stageKey: "exam" } },
        { key: "stage_count", label: "Aktif Tedaviler", config: { stageKey: "treatment" } },
        { key: "open_quotes_total", label: "Bekleyen Planlar", config: {} },
        { key: "monthly_collections", label: "Aylık Tahsilat", config: {} },
      ],
      inventoryMode: "parts_consumption",
    },
  },

  physiotherapy_dietitian: {
    key: "physiotherapy_dietitian",
    category: "Özel Hizmet & Sağlık",
    title: "Fizyoterapi, Pilates & Diyetisyen",
    shortDesc: "Seans paketleri, kalan ders/randevu takibi, ölçüm kaydı ve tahsilat",
    samplePrompt:
      "Fizyoterapi, reformer pilates ve diyetisyen danışmanlık merkezimizde seans paketleri ve danışan takiplerini yönetiyoruz.",
    blueprint: {
      schemaVersion: "1.0",
      sectorKey: "physiotherapy_dietitian",
      displayName: "Fizyoterapi, Pilates & Diyetisyen Merkezi",
      businessModel: ["field_service"],
      confidence: 0.95,
      terminology: {
        customer: "Danışan",
        workOrder: "Seans Paketi",
        catalogItem: "Paket / Hizmet",
        quote: "Paket Teklifi",
      },
      enabledModules: ["customers", "quotes", "work_orders", "finance", "tracking_link"],
      navigation: [
        { key: "dashboard", label: "Özet Panel", module: "core" },
        { key: "customers", label: "Danışanlar", module: "customers" },
        { key: "quotes", label: "Paket Teklifleri", module: "quotes" },
        { key: "work_orders", label: "Seans Paketleri", module: "work_orders" },
        { key: "finance", label: "Tahsilat & Kasa", module: "finance" },
      ],
      workflowStages: [
        { key: "assessment", label: "İlk Değerlendirme", order: 1, isTerminal: false, triggersStockDeduction: false },
        { key: "active", label: "Seanslar Devam Ediyor", order: 2, isTerminal: false, triggersStockDeduction: false },
        { key: "completed", label: "Paket Tamamlandı", order: 3, isTerminal: true, triggersStockDeduction: false },
      ],
      customFields: {
        work_orders: [
          { key: "program_type", label: "Program Türü", type: "select", required: true, options: ["Fizyoterapi", "Reformer Pilates", "Klinik Beslenme / Diyet", "Manuel Terapi"] },
          { key: "total_sessions", label: "Toplam Seans", type: "number", required: true },
          { key: "specialist", label: "Uzman / Eğitmen", type: "text", required: false },
        ],
        customers: [],
      },
      customEntities: [
        {
          key: "body_measurements",
          label: "Ölçüm & Gelişim Kartları",
          singularLabel: "Ölçüm",
          description: "Kilo, yağ oranı veya hareket açıklığı gelişim kayıtları",
          fields: [
            { key: "measure_date", label: "Ölçüm Tarihi", type: "date", required: true },
            { key: "summary", label: "Ölçüm Özeti", type: "text", required: true },
          ],
        },
      ],
      dashboardWidgets: [
        { key: "stage_count", label: "İlk Değerlendirme", config: { stageKey: "assessment" } },
        { key: "stage_count", label: "Aktif Paketler", config: { stageKey: "active" } },
        { key: "open_quotes_total", label: "Teklifler", config: {} },
        { key: "monthly_collections", label: "Aylık Tahsilat", config: {} },
      ],
      inventoryMode: "custom_material_list",
    },
  },

  accounting_tax_office: {
    key: "accounting_tax_office",
    category: "Özel Hizmet & Sağlık",
    title: "Mali Müşavirlik & Ofis Takip",
    shortDesc: "Mükellef dosyaları, aylık beyanname/SGK kontrolü ve aidat tahsilat takibi",
    samplePrompt:
      "Serbest muhasebeci mali müşavirlik ofisimizde mükelleflerin KDV, muhtasar, SGK bildirimlerini ve aylık ücretlerini takip ediyoruz.",
    blueprint: {
      schemaVersion: "1.0",
      sectorKey: "accounting_tax_office",
      displayName: "Mali Müşavirlik & Mükellef Takip",
      businessModel: ["field_service"],
      confidence: 0.96,
      terminology: {
        customer: "Mükellef",
        workOrder: "Beyanname / Dosya",
        catalogItem: "Hizmet Kalemi",
        quote: "Ücret Teklifi",
      },
      enabledModules: ["customers", "quotes", "work_orders", "finance", "tracking_link"],
      navigation: [
        { key: "dashboard", label: "Özet Panel", module: "core" },
        { key: "customers", label: "Mükellefler", module: "customers" },
        { key: "quotes", label: "Ücret Teklifleri", module: "quotes" },
        { key: "work_orders", label: "Beyanname & İşler", module: "work_orders" },
        { key: "finance", label: "Aidat & Tahsilat", module: "finance" },
      ],
      workflowStages: [
        { key: "docs_wait", label: "Evrak Bekleniyor", order: 1, isTerminal: false, triggersStockDeduction: false },
        { key: "processing", label: "Kayıt & Hazırlık", order: 2, isTerminal: false, triggersStockDeduction: false },
        { key: "submitted", label: "Tahakkuk Gönderildi", order: 3, isTerminal: true, triggersStockDeduction: false },
      ],
      customFields: {
        work_orders: [
          { key: "declaration_type", label: "İşlem / Beyanname", type: "select", required: true, options: ["KDV + Muhtasar", "Geçici Vergi", "Kuruluş / Ticaret Sicil", "SGK Bildirge", "Yıllık Gelir / Kurumlar"] },
          { key: "period", label: "Dönem (Ay/Yıl)", type: "text", required: true, placeholder: "Örn. Aralık 2026" },
          { key: "tax_office", label: "Vergi Dairesi", type: "text", required: false },
        ],
        customers: [],
      },
      customEntities: [
        {
          key: "taxpayer_vault",
          label: "Mükellef Bilgi Kartları",
          singularLabel: "Mükellef Kartı",
          description: "Vergi no, şirket türü ve aylık sözleşme ücreti",
          fields: [
            { key: "tax_no", label: "VKN / TCKN", type: "text", required: true },
            { key: "company_type", label: "Şirket Türü", type: "select", required: true, options: ["Şahıs", "Limited (Ltd.)", "Anonim (A.Ş.)"] },
          ],
        },
      ],
      dashboardWidgets: [
        { key: "stage_count", label: "Evrak Bekleyen", config: { stageKey: "docs_wait" } },
        { key: "stage_count", label: "Hazırlanan", config: { stageKey: "processing" } },
        { key: "open_quotes_total", label: "Açık Teklifler", config: {} },
        { key: "monthly_collections", label: "Aylık Aidat Tahsilatı", config: {} },
      ],
      inventoryMode: "custom_material_list",
    },
  },

  real_estate_portfolio: {
    key: "real_estate_portfolio",
    category: "Özel Hizmet & Sağlık",
    title: "Emlak & Gayrimenkul Ofisi",
    shortDesc: "Portföy kayıtları, alıcı-satıcı eşleştirme, yer gösterme ve komisyon takibi",
    samplePrompt:
      "Satılık ve kiralık daire, arsa ve dükkan portföylerimizi, müşteri taleplerini ve tapu süreçlerini takip ediyoruz.",
    blueprint: {
      schemaVersion: "1.0",
      sectorKey: "real_estate_portfolio",
      displayName: "Emlak & Gayrimenkul Portföy Yönetimi",
      businessModel: ["sales"],
      confidence: 0.95,
      terminology: {
        customer: "Müşteri / Mal Sahibi",
        workOrder: "Satış / Kiralama Süreci",
        catalogItem: "Portföy",
        quote: "Hizmet Sözleşmesi",
      },
      enabledModules: ["customers", "quotes", "work_orders", "finance", "tracking_link"],
      navigation: [
        { key: "dashboard", label: "Özet Panel", module: "core" },
        { key: "customers", label: "Müşteriler", module: "customers" },
        { key: "quotes", label: "Teklif & Sözleşme", module: "quotes" },
        { key: "work_orders", label: "Satış / Kiralama", module: "work_orders" },
        { key: "finance", label: "Komisyon & Kasa", module: "finance" },
      ],
      workflowStages: [
        { key: "viewing", label: "Yer Gösterme", order: 1, isTerminal: false, triggersStockDeduction: false },
        { key: "deposit", label: "Kapora Alındı", order: 2, isTerminal: false, triggersStockDeduction: false },
        { key: "deed", label: "Tapu / Kontrat", order: 3, isTerminal: false, triggersStockDeduction: false },
        { key: "closed", label: "İşlem Tamamlandı", order: 4, isTerminal: true, triggersStockDeduction: false },
      ],
      customFields: {
        work_orders: [
          { key: "deal_type", label: "İşlem Türü", type: "select", required: true, options: ["Satılık Konut", "Kiralık Konut", "Ticari / Dükkan", "Arsa / Tarla"] },
          { key: "location", label: "Mahalle / İlçe", type: "text", required: true },
          { key: "listing_price", label: "Portföy Bedeli (₺)", type: "currency", required: false },
        ],
        customers: [],
      },
      customEntities: [
        {
          key: "properties",
          label: "Portföy Listesi",
          singularLabel: "Portföy",
          description: "Aktif satılık ve kiralık gayrimenkul kayıtları",
          fields: [
            { key: "rooms", label: "Oda / m²", type: "text", required: true },
            { key: "price", label: "Fiyat (₺)", type: "currency", required: true },
          ],
        },
      ],
      dashboardWidgets: [
        { key: "stage_count", label: "Yer Gösterme", config: { stageKey: "viewing" } },
        { key: "stage_count", label: "Kapora & Tapu", config: { stageKey: "deposit" } },
        { key: "open_quotes_total", label: "Bekleyen Sözleşme", config: {} },
        { key: "monthly_collections", label: "Aylık Komisyon", config: {} },
      ],
      inventoryMode: "custom_material_list",
    },
  },

  rent_a_car_fleet: {
    key: "rent_a_car_fleet",
    category: "Özel Hizmet & Sağlık",
    title: "Rent a Car & Araç Kiralama",
    shortDesc: "Günlük/aylık araç kiralama, teslim-iade km, HGS/ceza ve filo bakımı",
    samplePrompt:
      "Günlük ve kurumsal aylık araç kiralama yapıyoruz; kiralama tarihleri, teslim km ve kasko/bakım takibi gerekiyor.",
    blueprint: {
      schemaVersion: "1.0",
      sectorKey: "rent_a_car_fleet",
      displayName: "Rent a Car & Araç Kiralama Yönetimi",
      businessModel: ["sales", "field_service"],
      confidence: 0.96,
      terminology: {
        customer: "Kiracı / Firma",
        workOrder: "Kiralama Sözleşmesi",
        catalogItem: "Ek Hizmet",
        quote: "Kiralama Teklifi",
      },
      enabledModules: ["customers", "quotes", "work_orders", "finance", "tracking_link"],
      navigation: [
        { key: "dashboard", label: "Özet Panel", module: "core" },
        { key: "customers", label: "Müşteriler", module: "customers" },
        { key: "quotes", label: "Fiyat Teklifleri", module: "quotes" },
        { key: "work_orders", label: "Kiralamalar", module: "work_orders" },
        { key: "finance", label: "Tahsilat & Depozito", module: "finance" },
      ],
      workflowStages: [
        { key: "reserved", label: "Rezervasyon", order: 1, isTerminal: false, triggersStockDeduction: false },
        { key: "rented", label: "Araç Kirada", order: 2, isTerminal: false, triggersStockDeduction: false },
        { key: "returned", label: "İade & Kontrol", order: 3, isTerminal: true, triggersStockDeduction: false },
      ],
      customFields: {
        work_orders: [
          { key: "plate", label: "Araç Plakası", type: "text", required: true, placeholder: "34 RNT 104" },
          { key: "days", label: "Kiralama Süresi (Gün)", type: "number", required: true },
          { key: "start_km", label: "Çıkış Kilometresi", type: "number", required: false },
          { key: "deposit", label: "Depozito (₺)", type: "currency", required: false },
        ],
        customers: [],
      },
      customEntities: [
        {
          key: "fleet_vehicles",
          label: "Filo Araçları",
          singularLabel: "Araç",
          description: "Kiralık araçların muayene, kasko ve sigorta bitiş tarihleri",
          fields: [
            { key: "plate", label: "Plaka", type: "text", required: true },
            { key: "insurance_end", label: "Kasko / Muayene Bitiş", type: "date", required: false },
          ],
        },
      ],
      dashboardWidgets: [
        { key: "stage_count", label: "Rezervasyonlar", config: { stageKey: "reserved" } },
        { key: "stage_count", label: "Kiradaki Araçlar", config: { stageKey: "rented" } },
        { key: "open_quotes_total", label: "Açık Teklifler", config: {} },
        { key: "monthly_collections", label: "Aylık Kira Geliri", config: {} },
      ],
      inventoryMode: "custom_material_list",
    },
  },

  wholesale_distribution: {
    key: "wholesale_distribution",
    category: "Özel Hizmet & Sağlık",
    title: "Toptan Satış & Bayi Dağıtım",
    shortDesc: "Bayi siparişleri, depo sevkiyatı, açık hesap borç ve çek/senet takibi",
    samplePrompt:
      "Gıda, nalburiye veya hırdavat toptancılığı yapıyoruz; bayi siparişleri, sevkiyat ve vadeli tahsilat takibi gerekiyor.",
    blueprint: {
      schemaVersion: "1.0",
      sectorKey: "wholesale_distribution",
      displayName: "Toptan Satış, Dağıtım & Bayi Yönetimi",
      businessModel: ["sales"],
      confidence: 0.96,
      terminology: {
        customer: "Bayi / Market",
        workOrder: "Toptan Sipariş",
        catalogItem: "Ürün Stoğu",
        quote: "Fiyat Listesi / Teklif",
      },
      enabledModules: ["customers", "quotes", "work_orders", "inventory", "finance", "tracking_link"],
      navigation: [
        { key: "dashboard", label: "Özet Panel", module: "core" },
        { key: "customers", label: "Bayiler", module: "customers" },
        { key: "quotes", label: "Teklifler", module: "quotes" },
        { key: "work_orders", label: "Sipariş & Sevkiyat", module: "work_orders" },
        { key: "inventory", label: "Depo & Stok", module: "inventory" },
        { key: "finance", label: "Cari & Çek/Senet", module: "finance" },
      ],
      workflowStages: [
        { key: "ordered", label: "Sipariş Alındı", order: 1, isTerminal: false, triggersStockDeduction: false },
        { key: "picking", label: "Depoda Hazırlanıyor", order: 2, isTerminal: false, triggersStockDeduction: true },
        { key: "dispatched", label: "Sevkiyatta", order: 3, isTerminal: false, triggersStockDeduction: false },
        { key: "delivered", label: "Teslim Edildi", order: 4, isTerminal: true, triggersStockDeduction: false },
      ],
      customFields: {
        work_orders: [
          { key: "delivery_route", label: "Dağıtım Bölgesi / Rut", type: "text", required: false, placeholder: "Örn. Anadolu Yakası — Salı Rutu" },
          { key: "payment_term", label: "Ödeme Vadesi", type: "select", required: true, options: ["Peşin", "15 Gün Vadeli", "30 Gün Vadeli", "60 Gün Çek"] },
          { key: "box_count", label: "Koli / Palet Adedi", type: "number", required: false },
        ],
        customers: [],
      },
      customEntities: [
        {
          key: "dealer_routes",
          label: "Dağıtım Rutları",
          singularLabel: "Rut",
          description: "Haftalık araç dağıtım bölgeleri ve sorumlu plasiyerler",
          fields: [
            { key: "route_day", label: "Rut Günü", type: "text", required: true },
            { key: "driver", label: "Plasiyer / Şoför", type: "text", required: false },
          ],
        },
      ],
      dashboardWidgets: [
        { key: "stage_count", label: "Yeni Siparişler", config: { stageKey: "ordered" } },
        { key: "stage_count", label: "Sevkiyatta", config: { stageKey: "dispatched" } },
        { key: "low_stock_count", label: "Kritik Depo Stoğu", config: {} },
        { key: "monthly_collections", label: "Aylık Tahsilat", config: {} },
      ],
      inventoryMode: "parts_consumption",
    },
  },
};
