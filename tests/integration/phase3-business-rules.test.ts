import { describe, it, expect, vi } from "vitest";
import {
  applyStockMovementInTx,
  BusinessRuleError,
} from "@/modules/inventory/inventory.service";
import { convertQuoteToWorkOrderInTx } from "@/modules/quotes/quote.service";
import {
  transitionWorkOrderStageInTx,
  validateCustomDataAgainstBlueprint,
} from "@/modules/work-orders/work-order.service";
import { getValidatedTemplateBlueprint } from "@/core/sector-engine/templates";

const TENANT_ID = "11111111-1111-4111-8111-111111111111";
const USER_ID = "22222222-2222-4222-8222-222222222222";
const ITEM_ID = "33333333-3333-4333-8333-333333333333";
const QUOTE_ID = "44444444-4444-4444-8444-444444444444";
const WO_ID = "55555555-5555-4555-8555-555555555555";

describe("Phase 3 — Core Business Rules (Stock, Idempotent Orders, Dynamic Fields)", () => {
  it("prevents negative stock balances on deduction", async () => {
    const mockTx = {
      catalogItem: {
        findFirst: vi.fn().mockResolvedValue({
          id: ITEM_ID,
          name: "3mm DKP Sac",
          unit: "tabaka",
          stockQty: 2,
        }),
        update: vi.fn(),
      },
      inventoryMovement: { create: vi.fn() },
    };

    await expect(
      applyStockMovementInTx(mockTx as never, TENANT_ID, USER_ID, {
        catalogItemId: ITEM_ID,
        type: "PRODUCTION_CONSUME",
        quantity: 5,
      })
    ).rejects.toMatchObject({ code: "INSUFFICIENT_STOCK" });

    expect(mockTx.catalogItem.update).not.toHaveBeenCalled();
  });

  it("rejects duplicate quote-to-work-order conversions (idempotency)", async () => {
    const mockTx = {
      quote: {
        findFirst: vi.fn().mockResolvedValue({
          id: QUOTE_ID,
          quoteNo: "TKL-0001",
          lines: [],
          workOrder: { id: WO_ID, orderNo: "IS-0001" },
        }),
      },
      workOrder: { create: vi.fn() },
    };

    await expect(
      convertQuoteToWorkOrderInTx(
        mockTx as never,
        TENANT_ID,
        USER_ID,
        QUOTE_ID,
        "ordered"
      )
    ).rejects.toMatchObject({ code: "QUOTE_ALREADY_CONVERTED" });

    expect(mockTx.workOrder.create).not.toHaveBeenCalled();
  });

  it("deducts stock once when entering a deduction stage and prevents double deduction", async () => {
    const sobaBlueprint = getValidatedTemplateBlueprint("stove_manufacturing");
    let stockQty = 10;

    const mockTx = {
      workOrder: {
        findFirst: vi.fn(),
        update: vi.fn(),
      },
      catalogItem: {
        findFirst: vi.fn().mockImplementation(async () => ({
          id: ITEM_ID,
          name: "3mm DKP Sac",
          unit: "tabaka",
          stockQty,
        })),
        update: vi.fn().mockImplementation(async ({ data }) => {
          stockQty = Number(data.stockQty);
          return { id: ITEM_ID, stockQty };
        }),
      },
      inventoryMovement: { create: vi.fn().mockResolvedValue({ id: "mov-1" }) },
      auditLog: { create: vi.fn().mockResolvedValue({ id: "aud-1" }) },
    };

    // First transition into laser_weld (triggersStockDeduction = true)
    mockTx.workOrder.findFirst.mockResolvedValueOnce({
      id: WO_ID,
      orderNo: "IS-0001",
      stageKey: "ordered",
      stockDeducted: false,
      items: [
        { catalogItemId: ITEM_ID, quantity: 4, deductFromStock: true },
      ],
    });
    mockTx.workOrder.update.mockResolvedValueOnce({
      id: WO_ID,
      stageKey: "laser_weld",
      stockDeducted: true,
    });

    const first = await transitionWorkOrderStageInTx(
      mockTx as never,
      TENANT_ID,
      USER_ID,
      WO_ID,
      "laser_weld",
      sobaBlueprint
    );

    expect(first.stockDeducted).toBe(true);
    expect(stockQty).toBe(6);

    // Second transition back into laser_weld — stockDeducted is already true!
    mockTx.workOrder.findFirst.mockResolvedValueOnce({
      id: WO_ID,
      orderNo: "IS-0001",
      stageKey: "painting",
      stockDeducted: true,
      items: [
        { catalogItemId: ITEM_ID, quantity: 4, deductFromStock: true },
      ],
    });
    mockTx.workOrder.update.mockResolvedValueOnce({
      id: WO_ID,
      stageKey: "laser_weld",
      stockDeducted: true,
    });

    await transitionWorkOrderStageInTx(
      mockTx as never,
      TENANT_ID,
      USER_ID,
      WO_ID,
      "laser_weld",
      sobaBlueprint
    );

    expect(stockQty).toBe(6); // Must NOT deduct a second time!
  });

  it("enforces sector-specific required custom fields from the active blueprint", () => {
    const mobilyaBlueprint = getValidatedTemplateBlueprint(
      "furniture_manufacturing"
    );

    expect(() =>
      validateCustomDataAgainstBlueprint(mobilyaBlueprint, {
        product_type: "Mutfak Dolabı",
        // missing required `dimensions`
      })
    ).toThrow(BusinessRuleError);

    expect(() =>
      validateCustomDataAgainstBlueprint(mobilyaBlueprint, {
        product_type: "Mutfak Dolabı",
        dimensions: "420×240×60 cm",
      })
    ).not.toThrow();
  });
});
