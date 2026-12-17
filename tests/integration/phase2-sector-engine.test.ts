import { describe, it, expect, vi } from "vitest";
import { workspaceBlueprintSchema } from "@/core/sector-engine/blueprint.schema";
import {
  getPilotTemplates,
  getValidatedTemplateBlueprint,
} from "@/core/sector-engine/templates";
import {
  analyzeBusinessSector,
  classifySectorDeterministically,
} from "@/core/ai/sector-analyzer";
import { AiProvider } from "@/core/ai/provider";

describe("Phase 2 — AI Sector Engine & WorkspaceBlueprint Validation", () => {
  it("validates all 4 pilot sector templates against the strict Zod schema", () => {
    const templates = getPilotTemplates();
    expect(templates).toHaveLength(4);

    for (const tpl of templates) {
      const parsed = workspaceBlueprintSchema.safeParse(tpl.blueprint);
      expect(parsed.success, `Template ${tpl.key} failed validation`).toBe(true);
    }
  });

  it("rejects AI JSON with unsupported modules or disallowed field types", () => {
    const validMobilya = getValidatedTemplateBlueprint("furniture_manufacturing");

    const withUnsupportedModule = {
      ...validMobilya,
      enabledModules: [...validMobilya.enabledModules, "crypto_wallet"],
    };
    expect(workspaceBlueprintSchema.safeParse(withUnsupportedModule).success).toBe(
      false
    );

    const withInvalidFieldType = {
      ...validMobilya,
      customFields: {
        ...validMobilya.customFields,
        work_orders: [
          { key: "bad_field", label: "Kötü Alan", type: "raw_sql", required: false },
        ],
      },
    };
    expect(workspaceBlueprintSchema.safeParse(withInvalidFieldType).success).toBe(
      false
    );
  });

  it("rejects duplicate workflow stage keys", () => {
    const validSoba = getValidatedTemplateBlueprint("stove_manufacturing");
    const duplicateStages = {
      ...validSoba,
      workflowStages: [
        ...validSoba.workflowStages,
        {
          key: validSoba.workflowStages[0].key,
          label: "Tekrarlayan Aşama",
          order: 9,
          isTerminal: false,
          triggersStockDeduction: false,
        },
      ],
    };
    expect(workspaceBlueprintSchema.safeParse(duplicateStages).success).toBe(false);
  });

  it("classifies Turkish business descriptions to the right pilot sector", () => {
    expect(
      classifySectorDeterministically(
        "Pelet ve döküm kuzine soba üretimi yapıyoruz, sac stoğu takip ediyoruz"
      )
    ).toBe("stove_manufacturing");

    expect(
      classifySectorDeterministically(
        "Özel ölçü mutfak dolabı ve gardırop kesim montaj atölyesiyiz"
      )
    ).toBe("furniture_manufacturing");

    expect(
      classifySectorDeterministically(
        "Oto mekanik tamir servisi, plaka ve yedek parça takibi"
      )
    ).toBe("automotive_service");

    expect(
      classifySectorDeterministically(
        "Kombi ve tesisat arıza saha teknik servisi veriyoruz"
      )
    ).toBe("field_technical_service");
  });

  it("falls back safely to validated template when AI returns malformed JSON", async () => {
    const brokenProvider: AiProvider = {
      name: "mock-broken",
      generateJson: vi.fn().mockResolvedValue({
        rawJson: '{"schemaVersion":"1.0","enabledModules":["hacked_module"]}',
        provider: "mock-broken",
        model: "test-model",
        promptTokens: 50,
        completionTokens: 20,
      }),
    };

    const result = await analyzeBusinessSector(
      { description: "Döküm soba ve kuzine imalatı yapıyoruz" },
      brokenProvider
    );

    expect(result.source).toBe("TEMPLATE");
    expect(result.blueprint.sectorKey).toBe("stove_manufacturing");
    expect(result.warnings.length).toBeGreaterThan(0);
  });

  it("accepts valid high-confidence AI_GENERATED blueprint from provider", async () => {
    const customBlueprint = {
      ...getValidatedTemplateBlueprint("furniture_manufacturing"),
      displayName: "Butik Mutfak & Banyo Dolabı İmalatı",
      confidence: 0.94,
    };

    const goodProvider: AiProvider = {
      name: "mock-good",
      generateJson: vi.fn().mockResolvedValue({
        rawJson: JSON.stringify(customBlueprint),
        provider: "mock-good",
        model: "test-model",
        promptTokens: 120,
        completionTokens: 210,
      }),
    };

    const result = await analyzeBusinessSector(
      { description: "Butik mutfak ve banyo dolabı imalatı yapıyoruz" },
      goodProvider
    );

    expect(result.source).toBe("AI_GENERATED");
    expect(result.blueprint.displayName).toBe(
      "Butik Mutfak & Banyo Dolabı İmalatı"
    );
    expect(result.warnings).toHaveLength(0);
  });
});
