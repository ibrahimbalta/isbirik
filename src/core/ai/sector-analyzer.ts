import {
  WorkspaceBlueprint,
  workspaceBlueprintSchema,
} from "@/core/sector-engine/blueprint.schema";
import {
  getTemplateByKey,
  getValidatedTemplateBlueprint,
  PilotSectorKey,
} from "@/core/sector-engine/templates";
import { AiProvider, getConfiguredAiProvider } from "./provider";

export interface AnalyzeSectorInput {
  description?: string;
  selectedSectorKey?: string;
  companyName?: string;
}

export interface AnalyzeSectorResult {
  blueprint: WorkspaceBlueprint;
  source: "AI_GENERATED" | "TEMPLATE";
  warnings: string[];
  usage?: {
    provider: string;
    model: string;
    promptTokens: number;
    completionTokens: number;
  };
}

const KEYWORD_RULES: { key: PilotSectorKey; words: string[] }[] = [
  {
    key: "stove_manufacturing",
    words: ["soba", "pelet", "kuzine", "şömine", "somine", "sac", "döküm", "dokum", "metal", "lazer", "kaynak", "kazan"],
  },
  {
    key: "pvc_glass_balcony",
    words: ["pimapen", "pvc", "cam balkon", "alüminyum", "aluminyum", "doğrama", "dograma", "sineklik", "panjur"],
  },
  {
    key: "printing_signage",
    words: ["matbaa", "tabela", "reklam", "baskı", "baski", "folyo", "kutu harf", "broşür", "promosyon"],
  },
  {
    key: "textile_atelier",
    words: ["tekstil", "konfeksiyon", "dikim", "kumaş", "kumas", "fason", "numune", "kalıp", "kalip"],
  },
  {
    key: "marble_stone_workshop",
    words: ["mermer", "granit", "tezgah", "kuvars", "çimstone", "belenco", "porselen"],
  },
  {
    key: "automotive_service",
    words: ["oto", "araç", "arac", "plaka", "kaporta", "lastik", "motor", "mekanik", "yedek parça"],
  },
  {
    key: "electronics_repair",
    words: ["telefon", "bilgisayar", "laptop", "elektronik", "ekran", "imei", "anakart", "tablet"],
  },
  {
    key: "carpet_cleaning_service",
    words: ["halı", "hali", "koltuk yıkama", "yıkama", "yikama", "stor perde"],
  },
  {
    key: "electrical_contracting",
    words: ["elektrik", "pano", "kablo", "aydınlatma", "trafo", "güneş enerjisi", "taahhüt"],
  },
  {
    key: "construction_renovation",
    words: ["inşaat", "insaat", "tadilat", "dekorasyon", "boya", "seramik", "mantolama", "şantiye", "santiye"],
  },
  {
    key: "field_technical_service",
    words: ["kombi", "tesisat", "klima", "petek", "beyaz eşya", "teknisyen", "saha", "arıza", "ariza"],
  },
  {
    key: "cnc_laser_machining",
    words: ["cnc", "fiber lazer", "lazer kesim", "abkant", "büküm", "bukum", "torna", "dxf", "fason kesim"],
  },
  {
    key: "aluminum_railings_shutter",
    words: ["kepenk", "pergola", "bioklimatik", "küpeşte", "kupeste", "korkuluk", "giyotin", "seksiyonel"],
  },
  {
    key: "upholstery_curtain_workshop",
    words: ["koltuk döşeme", "doseme", "döşeme", "sünger", "sunger", "fon perde", "tül perde", "perdeci", "kartela"],
  },
  {
    key: "wedding_dress_tailor",
    words: ["gelinlik", "nişanlık", "abiye", "moda evi", "prova", "özel dikim", "terzi", "kına"],
  },
  {
    key: "auto_detailing_wrapping",
    words: ["ppf", "seramik kaplama", "cam filmi", "oto kuaför", "detailing", "pasta cila", "folyo kaplama"],
  },
  {
    key: "elevator_maintenance",
    words: ["asansör", "asansor", "kırmızı etiket", "yeşil etiket", "bina bakım", "revizyon"],
  },
  {
    key: "security_camera_alarm",
    words: ["güvenlik kamerası", "kamera", "cctv", "nvr", "alarm", "bariyer", "kartlı geçiş", "yangın algılama"],
  },
  {
    key: "pest_control_cleaning",
    words: ["ilaçlama", "ilaclama", "haşere", "dezenfeksiyon", "kurumsal temizlik", "ofis temizlik", "temizlik şirketi"],
  },
  {
    key: "solar_energy_epc",
    words: ["ges", "güneş paneli", "gunes paneli", "inverter", "ısı pompası", "isi pompasi", "kwp", "çağrı mektubu"],
  },
  {
    key: "landscaping_pool",
    words: ["peyzaj", "bahçe", "bahce", "havuz", "otomatik sulama", "rulo çim", "yüzme havuzu"],
  },
  {
    key: "dental_lab_prosthetics",
    words: ["diş protez", "dis protez", "zirkonyum", "diş laboratuvarı", "implant", "cad/cam", "lamina", "diş hekimi"],
  },
  {
    key: "photography_production",
    words: ["fotoğraf", "fotograf", "prodüksiyon", "video çekim", "düğün çekim", "stüdyo", "albüm", "drone"],
  },
  {
    key: "agricultural_machinery_service",
    words: ["traktör", "traktor", "biçerdöver", "tarım makinesi", "tarim", "pulluk", "hidrolik", "çiftçi"],
  },
  {
    key: "tire_alignment_service",
    words: ["lastik", "rot balans", "jant", "lastik oteli", "kışlık lastik", "yazlık lastik"],
  },
  {
    key: "water_purifier_service",
    words: ["su arıtma", "su aritma", "filtre değişim", "membran", "tds", "arıtma cihazı"],
  },
  {
    key: "ironwork_steel_roof",
    words: ["demir doğrama", "demir dograma", "ferforje", "çelik çatı", "sundurma", "bahçe kapısı", "çelik konstrüksiyon"],
  },
  {
    key: "roadside_towing_service",
    words: ["oto kurtarma", "çekici", "cekici", "yol yardım", "yol yardim", "kurtarıcı"],
  },
  {
    key: "moving_logistics_service",
    words: ["nakliyat", "evden eve", "taşımacılık", "asansörlü taşıma", "eşya depolama", "nakliye"],
  },
  {
    key: "dry_cleaning_laundry",
    words: ["kuru temizleme", "ütü", "utu", "çamaşırhane", "askı", "leke çıkarma"],
  },
  {
    key: "veterinary_pet_clinic",
    words: ["veteriner", "pet kuaför", "kedi", "köpek", "aşı takvimi", "mikroçip", "hayvan kliniği"],
  },
  {
    key: "optical_eyewear_shop",
    words: ["optik", "gözlük", "gozluk", "lens", "çerçeve", "göz reçetesi", "progresif"],
  },
  {
    key: "beauty_salon_clinic",
    words: ["güzellik merkezi", "lazer epilasyon", "cilt bakımı", "estetik", "protez tırnak", "kuaför", "seans"],
  },
  {
    key: "event_catering_florist",
    words: ["organizasyon", "düğün organizasyon", "nişan", "çiçekçi", "cicekci", "süsleme", "davet"],
  },
  {
    key: "bakery_pastry_orders",
    words: ["pastane", "pasta", "baklava", "fırın", "firin", "börek", "tatlı", "butik pasta"],
  },
  {
    key: "tent_awning_tarpaulin",
    words: ["tente", "branda", "kış bahçesi", "mafsallı", "şeffaf branda", "gölgelik"],
  },
  {
    key: "steel_door_manufacturing",
    words: ["çelik kapı", "celik kapi", "oda kapısı", "villa kapısı", "yangın kapısı"],
  },
  {
    key: "packaging_corrugated_box",
    words: ["ambalaj", "koli", "oluklu", "karton kutu", "mukavva", "kutu imalat"],
  },
  {
    key: "glass_mirror_workshop",
    words: ["camcı", "camci", "ayna", "duşakabin", "dusakabin", "temperli", "ısıcam", "isicam"],
  },
  {
    key: "jewelry_goldsmith_workshop",
    words: ["kuyumcu", "takı", "taki", "pırlanta", "altın", "sadekar", "mıhlama", "alyans"],
  },
  {
    key: "shoe_leather_workshop",
    words: ["ayakkabı", "ayakkabi", "saya", "saraciye", "deri çanta", "kundura"],
  },
  {
    key: "plastic_injection_mold",
    words: ["enjeksiyon", "plastik kalıp", "granül", "granul", "plastik baskı"],
  },
  {
    key: "kitchen_industrial_stainless",
    words: ["endüstriyel mutfak", "paslanmaz", "krom tezgah", "davlumbaz", "304 paslanmaz"],
  },
  {
    key: "hvac_chiller_ventilation",
    words: ["vrf", "chiller", "havalandırma", "soğuk hava deposu", "klima montaj", "soğutma"],
  },
  {
    key: "auto_body_paint_shop",
    words: ["kaporta", "fırın boya", "göçük", "gocuk", "hasar onarım", "ekspertiz", "kasko"],
  },
  {
    key: "motorcycle_ebike_service",
    words: ["motosiklet", "motor servisi", "scooter", "bisiklet tamir", "kurye motor"],
  },
  {
    key: "boat_marine_maintenance",
    words: ["yat", "tekne", "marin", "zehirli boya", "tersane", "marina"],
  },
  {
    key: "forklift_generator_service",
    words: ["forklift", "jeneratör", "jenerator", "istif makinesi", "manlift", "kompresör"],
  },
  {
    key: "locksmith_auto_key",
    words: ["çilingir", "cilingir", "oto anahtar", "immobilizer", "anahtarcı", "kumanda kopyalama"],
  },
  {
    key: "natural_gas_heating",
    words: ["doğalgaz", "dogalgaz", "kalorifer", "yerden ısıtma", "igdaş", "mekanik tesisat"],
  },
  {
    key: "insulation_waterproofing",
    words: ["mantolama", "çatı", "cati", "izolasyon", "su yalıtımı", "dış cephe", "poliüretan"],
  },
  {
    key: "drilling_borehole_pump",
    words: ["sondaj", "su kuyusu", "artezyen", "dalgıç pompa", "hidrofor"],
  },
  {
    key: "prefab_container_house",
    words: ["prefabrik", "konteyner", "tiny house", "hafif çelik ev", "yaşam konteyneri"],
  },
  {
    key: "dental_clinic_patient",
    words: ["diş kliniği", "dis klinigi", "diş hekimi", "implant", "ortodonti", "kanal tedavisi"],
  },
  {
    key: "physiotherapy_dietitian",
    words: ["fizyoterapi", "pilates", "reformer", "diyetisyen", "beslenme uzmanı", "manuel terapi"],
  },
  {
    key: "accounting_tax_office",
    words: ["mali müşavir", "muhasebe", "smmm", "beyanname", "mükellef", "vergi dairesi"],
  },
  {
    key: "real_estate_portfolio",
    words: ["emlak", "gayrimenkul", "portföy", "satılık daire", "kiralık", "tapu"],
  },
  {
    key: "rent_a_car_fleet",
    words: ["rent a car", "araç kiralama", "arac kiralama", "filo kiralama", "oto kiralama"],
  },
  {
    key: "wholesale_distribution",
    words: ["toptan", "toptancı", "bayi dağıtım", "plasiyer", "nalburiye", "hırdavat", "rut"],
  },
  {
    key: "furniture_manufacturing",
    words: ["mobilya", "marangoz", "mutfak", "dolap", "gardırop", "gardirop", "mdf", "ahşap", "ahsap", "kesim", "bantlama"],
  },
];

export function classifySectorDeterministically(
  description?: string,
  selectedSectorKey?: string
): PilotSectorKey {
  if (selectedSectorKey && getTemplateByKey(selectedSectorKey)) {
    return selectedSectorKey as PilotSectorKey;
  }

  const text = (description ?? "").toLowerCase();
  let bestKey: PilotSectorKey = "furniture_manufacturing";
  let bestScore = 0;

  for (const rule of KEYWORD_RULES) {
    let score = 0;
    for (const word of rule.words) {
      if (text.includes(word)) score += 1;
    }
    if (score > bestScore) {
      bestScore = score;
      bestKey = rule.key;
    }
  }

  return bestKey;
}

const SYSTEM_PROMPT = `Sen İşbirik SaaS platformunun AI Sector Engine modülüsün.
Kullanıcının işletme açıklamasını analiz edip yalnızca geçerli bir WorkspaceBlueprint JSON nesnesi döndür.
Zorunlu Kurallar:
- Yalnızca JSON döndür, markdown veya açıklama ekleme.
- schemaVersion tam olarak "1.0" olmalı.
- sectorKey ve tüm key alanları (navigation.key, workflowStages.key, customFields.*.key) yalnızca küçük İngilizce harf, rakam ve alt çizgi (^[a-z0-9_]+$) içermeli; Türkçe karakter (ç,ğ,ı,ö,ş,ü) kullanma.
- businessModel dizisi sadece şunlardan seçilebilir: custom_manufacturing, series_manufacturing, sales, wholesale_dealer, installation, repair_service, field_service.
- enabledModules sadece şunlardan seçilebilir: customers, quotes, work_orders, inventory, finance, tracking_link.
- navigation.module sadece "core" veya enabledModules içindeki değerlerden biri olabilir.
- customFields nesnesi hem "work_orders" hem "customers" dizilerini içermeli; alan type değerleri sadece şunlar olabilir: text, textarea, number, currency, date, select, boolean. ("select" tipinde options dizisi zorunludur.)
- customEntities dizisinde mutlaka bu sektöre özel 1 ile 3 arası ana kayıt ekranı (ERP tablosu) tanımla! Örnek: Oto servis için "araclar" (Araçlar), Diş Lab için "klinikler" (Klinikler & Hekimler), Gelinlikçi için "gelinlikler" (Gelinlik Modelleri), Yat Bakım için "tekneler" (Tekneler & Yatlar), Emlak için "portfoyler" (Portföyler). Her customEntity nesnesi { key, label, singularLabel, description, fields: [...] } biçiminde olmalı.
- Eğer işletme fiziksel stok/malzeme kullanmayan saf bir hizmet/danışmanlık firmasıysa enabledModules ve navigation içinden "inventory" modülünü çıkar.
- dashboardWidgets key değerleri sadece şunlar olabilir: stage_count, upcoming_due, open_quotes_total, low_stock_count, monthly_collections.
- inventoryMode sadece şunlardan biri olabilir: custom_material_list, recipe_bom, parts_consumption, technician_bag.
- confidence 0.85 ile 0.99 arasında bir sayı olmalı.
- Tüm label, displayName ve terminology metinleri doğal, sade Türkçe olmalı.`;

function sanitizeKey(raw: unknown, fallback: string): string {
  if (typeof raw !== "string") return fallback;
  const map: Record<string, string> = {
    ç: "c", ğ: "g", ı: "i", İ: "i", ö: "o", ş: "s", ü: "u",
    Ç: "c", Ğ: "g", Ö: "o", Ş: "s", Ü: "u",
  };
  const clean = raw
    .split("")
    .map((c) => map[c] ?? c)
    .join("")
    .toLowerCase()
    .replace(/[^a-z0-9_]+/g, "_")
    .replace(/^_+|_+$/g, "")
    .slice(0, 40);
  return clean.length >= 2 ? clean : fallback;
}

function sanitizeAiBlueprintCandidate(raw: unknown): unknown {
  if (!raw || typeof raw !== "object") return raw;
  const obj = { ...(raw as Record<string, unknown>) };
  obj.sectorKey = sanitizeKey(obj.sectorKey, "custom_sector");
  if (Array.isArray(obj.navigation)) {
    obj.navigation = obj.navigation.map((n, i) =>
      n && typeof n === "object"
        ? { ...(n as Record<string, unknown>), key: sanitizeKey((n as Record<string, unknown>).key, `nav_${i + 1}`) }
        : n
    );
  }
  if (Array.isArray(obj.workflowStages)) {
    obj.workflowStages = obj.workflowStages.map((s, i) =>
      s && typeof s === "object"
        ? { ...(s as Record<string, unknown>), key: sanitizeKey((s as Record<string, unknown>).key, `stage_${i + 1}`), order: i + 1 }
        : s
    );
  }
  if (obj.customFields && typeof obj.customFields === "object") {
    const cf = { ...(obj.customFields as Record<string, unknown>) };
    if (Array.isArray(cf.work_orders)) {
      cf.work_orders = cf.work_orders.map((f, i) =>
        f && typeof f === "object"
          ? { ...(f as Record<string, unknown>), key: sanitizeKey((f as Record<string, unknown>).key, `field_${i + 1}`) }
          : f
      );
    }
    if (!Array.isArray(cf.customers)) cf.customers = [];
    obj.customFields = cf;
  }
  if (Array.isArray(obj.customEntities)) {
    obj.customEntities = obj.customEntities.slice(0, 4).map((e, idx) => {
      if (!e || typeof e !== "object") return e;
      const ent = { ...(e as Record<string, unknown>) };
      ent.key = sanitizeKey(ent.key, `entity_${idx + 1}`);
      if (Array.isArray(ent.fields)) {
        ent.fields = ent.fields.slice(0, 12).map((f, fIdx) =>
          f && typeof f === "object"
            ? { ...(f as Record<string, unknown>), key: sanitizeKey((f as Record<string, unknown>).key, `efield_${fIdx + 1}`) }
            : f
        );
      }
      return ent;
    });
  } else {
    obj.customEntities = [];
  }
  return obj;
}

export async function analyzeBusinessSector(
  input: AnalyzeSectorInput,
  providerOverride?: AiProvider | null
): Promise<AnalyzeSectorResult> {
  const warnings: string[] = [];
  const fallbackKey = classifySectorDeterministically(
    input.description,
    input.selectedSectorKey
  );
  const fallbackBlueprint = getValidatedTemplateBlueprint(fallbackKey);

  // If user directly picked a template without custom description, return template immediately
  const hasDescription = (input.description?.trim().length ?? 0) >= 8;
  const provider =
    providerOverride !== undefined
      ? providerOverride
      : getConfiguredAiProvider();

  if (!hasDescription || !provider) {
    return {
      blueprint: fallbackBlueprint,
      source: "TEMPLATE",
      warnings,
    };
  }

  try {
    const response = await provider.generateJson({
      systemPrompt: SYSTEM_PROMPT,
      userPrompt: `İşletme Adı: ${input.companyName ?? "Belirtilmedi"}
Faaliyet Açıklaması: ${input.description}
Referans Şablon (gerekirse uyarla): ${JSON.stringify(fallbackBlueprint)}`,
      timeoutMs: 18000,
    });

    const parsedRaw = sanitizeAiBlueprintCandidate(JSON.parse(response.rawJson));
    const validated = workspaceBlueprintSchema.safeParse(parsedRaw);

    if (!validated.success) {
      warnings.push(
        "AI çıktısı şema doğrulamasından geçemedi; güvenli sektör şablonu uygulandı."
      );
      return {
        blueprint: fallbackBlueprint,
        source: "TEMPLATE",
        warnings,
        usage: {
          provider: response.provider,
          model: response.model,
          promptTokens: response.promptTokens,
          completionTokens: response.completionTokens,
        },
      };
    }

    if (validated.data.confidence < 0.7) {
      warnings.push(
        "AI güven skoru düşük olduğu için en yakın doğrulanmış sektör şablonu önerildi."
      );
      return {
        blueprint: fallbackBlueprint,
        source: "TEMPLATE",
        warnings,
        usage: {
          provider: response.provider,
          model: response.model,
          promptTokens: response.promptTokens,
          completionTokens: response.completionTokens,
        },
      };
    }

    return {
      blueprint: validated.data,
      source: "AI_GENERATED",
      warnings,
      usage: {
        provider: response.provider,
        model: response.model,
        promptTokens: response.promptTokens,
        completionTokens: response.completionTokens,
      },
    };
  } catch {
    warnings.push(
      "AI servisine ulaşılamadı; seçilen sektöre uygun şablon yüklendi."
    );
    return {
      blueprint: fallbackBlueprint,
      source: "TEMPLATE",
      warnings,
    };
  }
}
