import { z } from "zod";

export const ALLOWED_MODULES = [
  "customers",
  "quotes",
  "work_orders",
  "inventory",
  "finance",
  "tracking_link",
] as const;

export const ALLOWED_FIELD_TYPES = [
  "text",
  "textarea",
  "number",
  "currency",
  "date",
  "select",
  "boolean",
] as const;

export const ALLOWED_WIDGET_KEYS = [
  "stage_count",
  "upcoming_due",
  "open_quotes_total",
  "low_stock_count",
  "monthly_collections",
] as const;

export const ALLOWED_INVENTORY_MODES = [
  "custom_material_list",
  "recipe_bom",
  "parts_consumption",
  "technician_bag",
] as const;

export const moduleKeySchema = z.enum(ALLOWED_MODULES);
export const fieldTypeSchema = z.enum(ALLOWED_FIELD_TYPES);
export const widgetKeySchema = z.enum(ALLOWED_WIDGET_KEYS);
export const inventoryModeSchema = z.enum(ALLOWED_INVENTORY_MODES);

export const navigationItemSchema = z.object({
  key: z.string().min(2).max(40).regex(/^[a-z0-9_]+$/),
  label: z.string().trim().min(2).max(40),
  module: z.union([z.literal("core"), moduleKeySchema]),
});

export const workflowStageSchema = z.object({
  key: z.string().min(2).max(40).regex(/^[a-z0-9_]+$/),
  label: z.string().trim().min(2).max(40),
  order: z.number().int().min(1).max(20),
  isTerminal: z.boolean().default(false),
  triggersStockDeduction: z.boolean().default(false),
});

export const customFieldSchema = z.object({
  key: z.string().min(2).max(40).regex(/^[a-z0-9_]+$/),
  label: z.string().trim().min(2).max(60),
  type: fieldTypeSchema,
  required: z.boolean().default(false),
  placeholder: z.string().max(100).optional(),
  options: z.array(z.string().trim().min(1).max(60)).max(20).optional(),
});

export const dashboardWidgetSchema = z.object({
  key: widgetKeySchema,
  label: z.string().trim().min(2).max(50),
  config: z.record(z.union([z.string(), z.number(), z.boolean()])).default({}),
});

export const customEntitySchema = z.object({
  key: z.string().min(2).max(40).regex(/^[a-z0-9_]+$/),
  label: z.string().trim().min(2).max(40),
  singularLabel: z.string().trim().min(2).max(40),
  description: z.string().trim().max(160).optional(),
  fields: z.array(customFieldSchema).min(1).max(12),
});

export const workspaceBlueprintSchema = z
  .object({
    schemaVersion: z.literal("1.0"),
    sectorKey: z.string().min(2).max(50).regex(/^[a-z0-9_]+$/),
    displayName: z.string().trim().min(2).max(80),
    businessModel: z
      .array(
        z.enum([
          "custom_manufacturing",
          "series_manufacturing",
          "sales",
          "wholesale_dealer",
          "installation",
          "repair_service",
          "field_service",
        ])
      )
      .min(1)
      .max(5),
    confidence: z.number().min(0).max(1),
    terminology: z.object({
      customer: z.string().trim().min(2).max(40),
      workOrder: z.string().trim().min(2).max(40),
      catalogItem: z.string().trim().min(2).max(40),
      quote: z.string().trim().min(2).max(40),
    }),
    enabledModules: z.array(moduleKeySchema).min(2),
    navigation: z.array(navigationItemSchema).min(3).max(10),
    workflowStages: z.array(workflowStageSchema).min(2).max(10),
    customFields: z.object({
      work_orders: z.array(customFieldSchema).max(25).default([]),
      customers: z.array(customFieldSchema).max(15).default([]),
    }),
    customEntities: z.array(customEntitySchema).max(12).default([]),
    dashboardWidgets: z.array(dashboardWidgetSchema).min(2).max(6),
    inventoryMode: inventoryModeSchema,
  })
  .superRefine((bp, ctx) => {
    // Reject duplicate workflow stage keys
    const stageKeys = new Set<string>();
    for (const st of bp.workflowStages) {
      if (stageKeys.has(st.key)) {
        ctx.addIssue({
          code: z.ZodIssueCode.custom,
          message: `Tekrarlayan iş akışı aşama anahtarı: ${st.key}`,
          path: ["workflowStages"],
        });
      }
      stageKeys.add(st.key);
    }

    // Reject duplicate custom field keys in work_orders
    const fieldKeys = new Set<string>();
    for (const f of bp.customFields.work_orders) {
      if (fieldKeys.has(f.key)) {
        ctx.addIssue({
          code: z.ZodIssueCode.custom,
          message: `Tekrarlayan özel alan anahtarı: ${f.key}`,
          path: ["customFields", "work_orders"],
        });
      }
      fieldKeys.add(f.key);
    }

    // Ensure select fields have options
    for (const f of [...bp.customFields.work_orders, ...bp.customFields.customers]) {
      if (f.type === "select" && (!f.options || f.options.length === 0)) {
        ctx.addIssue({
          code: z.ZodIssueCode.custom,
          message: `Seçim alanı (${f.key}) en az bir seçenek içermelidir.`,
          path: ["customFields"],
        });
      }
    }
  });

export type WorkspaceBlueprint = z.infer<typeof workspaceBlueprintSchema>;
export type WorkflowStage = z.infer<typeof workflowStageSchema>;
export type CustomFieldDef = z.infer<typeof customFieldSchema>;
export type CustomEntityDef = z.infer<typeof customEntitySchema>;
