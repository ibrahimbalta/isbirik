"use client";

import React, { useState } from "react";
import { Upload } from "lucide-react";
import { WorkspaceCatalogItem } from "./DynamicWorkspaceShell";
import { BulkImportModal } from "./BulkImportModal";

interface InventoryTabProps {
  catalogLabel: string;
  catalog: WorkspaceCatalogItem[];
  onCatalogCreated: (item: WorkspaceCatalogItem) => void;
  onCatalogBulkImported?: (items: WorkspaceCatalogItem[]) => void;
  onStockUpdated: (itemId: string, nextQty: number) => void;
  onRecipeAdded: (
    parentItemId: string,
    recipe: { id: string; quantity: number; componentItem: { id: string; name: string; unit: string } }
  ) => void;
  onNotify: (msg: string) => void;
}

const KIND_LABELS: Record<string, string> = {
  PRODUCT: "Mamul Ürün",
  RAW_MATERIAL: "Hammadde",
  PART: "Yedek Parça",
  SERVICE: "Hizmet",
};

export function InventoryTab({
  catalogLabel,
  catalog,
  onCatalogCreated,
  onCatalogBulkImported,
  onStockUpdated,
  onRecipeAdded,
  onNotify,
}: InventoryTabProps) {
  const [showImportModal, setShowImportModal] = useState(false);
  const [newItem, setNewItem] = useState({
    name: "",
    kind: "PRODUCT",
    unit: "adet",
    stockQty: 0,
    minStockQty: 5,
    unitPrice: 0,
  });
  const [recipeForm, setRecipeForm] = useState({
    parentItemId: catalog[0]?.id ?? "",
    componentItemId: catalog[1]?.id ?? "",
    quantity: 1,
  });

  async function handleCreateCatalog(e: React.FormEvent) {
    e.preventDefault();
    const res = await fetch("/api/v1/catalog", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify(newItem),
    });
    const data = await res.json();
    if (!res.ok) {
      onNotify(data?.error?.message ?? "Stok kalemi eklenemedi.");
      return;
    }
    onCatalogCreated({
      id: data.item.id,
      name: data.item.name,
      kind: data.item.kind,
      unit: data.item.unit,
      stockQty: Number(data.item.stockQty),
      minStockQty: Number(data.item.minStockQty),
      unitPrice: Number(data.item.unitPrice),
      recipes: [],
    });
    setNewItem({
      name: "",
      kind: "PRODUCT",
      unit: "adet",
      stockQty: 0,
      minStockQty: 5,
      unitPrice: 0,
    });
    onNotify(`${catalogLabel} eklendi.`);
  }

  async function handleQuickMovement(itemId: string, type: "IN" | "OUT") {
    const res = await fetch("/api/v1/inventory/movements", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({
        catalogItemId: itemId,
        type,
        quantity: 1,
        note: type === "IN" ? "Hızlı stok girişi" : "Hızlı stok çıkışı",
      }),
    });
    const data = await res.json();
    if (!res.ok) {
      onNotify(data?.error?.message ?? "Stok hareketi yapılamadı.");
      return;
    }
    onStockUpdated(itemId, Number(data.item.stockQty));
    onNotify(type === "IN" ? "+1 stok girişi işlendi." : "-1 stok çıkışı işlendi.");
  }

  async function handleAddRecipe(e: React.FormEvent) {
    e.preventDefault();
    if (!recipeForm.parentItemId || !recipeForm.componentItemId) return;
    const res = await fetch(`/api/v1/catalog/${recipeForm.parentItemId}/recipe`, {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({
        componentItemId: recipeForm.componentItemId,
        quantity: recipeForm.quantity,
      }),
    });
    const data = await res.json();
    if (!res.ok) {
      onNotify(data?.error?.message ?? "Reçete bileşeni kaydedilemedi.");
      return;
    }
    onRecipeAdded(recipeForm.parentItemId, {
      id: data.recipe.id,
      quantity: Number(data.recipe.quantity),
      componentItem: data.recipe.componentItem,
    });
    onNotify("Ürün reçetesi (BOM) güncellendi.");
  }

  return (
    <div className="space-y-5">
      {/* Header with Bulk Import */}
      <div className="flex flex-wrap items-center justify-between gap-2">
        <div className="text-[14px] font-semibold text-[#141413]">
          {catalogLabel} Yönetimi ({catalog.length})
        </div>
        <button
          type="button"
          onClick={() => setShowImportModal(true)}
          className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-md border border-[#0F3D2E]/30 bg-[#0F3D2E]/8 hover:bg-[#0F3D2E]/15 text-[#0F3D2E] text-[12px] font-semibold cursor-pointer"
        >
          <Upload className="w-3.5 h-3.5" />
          Excel / CSV Toplu Yükle
        </button>
      </div>

      {/* Add Catalog Item */}
      <form
        onSubmit={handleCreateCatalog}
        className="rounded-xl border hairline bg-white p-5 grid grid-cols-1 sm:grid-cols-6 gap-3"
      >
        <input
          required
          type="text"
          placeholder={`${catalogLabel} adı`}
          value={newItem.name}
          onChange={(e) => setNewItem({ ...newItem, name: e.target.value })}
          className="sm:col-span-2 rounded-md border hairline px-3 py-2 text-[13px]"
        />
        <select
          value={newItem.kind}
          onChange={(e) => setNewItem({ ...newItem, kind: e.target.value })}
          className="rounded-md border hairline bg-white px-3 py-2 text-[13px]"
        >
          <option value="PRODUCT">Mamul Ürün</option>
          <option value="RAW_MATERIAL">Hammadde</option>
          <option value="PART">Yedek Parça</option>
          <option value="SERVICE">Hizmet</option>
        </select>
        <input
          type="text"
          placeholder="Birim (adet/plaka)"
          value={newItem.unit}
          onChange={(e) => setNewItem({ ...newItem, unit: e.target.value })}
          className="rounded-md border hairline px-3 py-2 text-[13px]"
        />
        <input
          type="number"
          min={0}
          placeholder="Başlangıç Stok"
          value={newItem.stockQty}
          onChange={(e) =>
            setNewItem({ ...newItem, stockQty: Number(e.target.value) })
          }
          className="rounded-md border hairline px-3 py-2 text-[13px]"
        />
        <button
          type="submit"
          className="px-4 py-2 rounded-md bg-[#0F3D2E] text-[#FAF9F6] text-[13px] font-medium cursor-pointer"
        >
          + Ekle
        </button>
      </form>

      {/* BOM / Recipe Builder */}
      {catalog.length >= 2 && (
        <form
          onSubmit={handleAddRecipe}
          className="rounded-xl border hairline bg-[#FAF9F6] p-4 space-y-3"
        >
          <div className="text-[12.5px] font-semibold text-[#141413]">
            Ürün Reçetesi (BOM) Tanımla — Teklif siparişe döndüğünde hammaddeler otomatik bağlanır
          </div>
          <div className="grid grid-cols-1 sm:grid-cols-4 gap-2.5">
            <select
              required
              value={recipeForm.parentItemId}
              onChange={(e) =>
                setRecipeForm({ ...recipeForm, parentItemId: e.target.value })
              }
              className="rounded-md border hairline bg-white px-3 py-2 text-[12.5px]"
            >
              <option value="">Ana Ürün seçin...</option>
              {catalog.map((c) => (
                <option key={c.id} value={c.id}>
                  1 × {c.name}
                </option>
              ))}
            </select>
            <select
              required
              value={recipeForm.componentItemId}
              onChange={(e) =>
                setRecipeForm({ ...recipeForm, componentItemId: e.target.value })
              }
              className="rounded-md border hairline bg-white px-3 py-2 text-[12.5px]"
            >
              <option value="">Hammadde / Parça seçin...</option>
              {catalog.map((c) => (
                <option key={c.id} value={c.id}>
                  {c.name} ({c.unit})
                </option>
              ))}
            </select>
            <input
              required
              type="number"
              min={0.1}
              step="0.1"
              placeholder="Miktar"
              value={recipeForm.quantity}
              onChange={(e) =>
                setRecipeForm({
                  ...recipeForm,
                  quantity: Number(e.target.value),
                })
              }
              className="rounded-md border hairline bg-white px-3 py-2 text-[12.5px]"
            />
            <button
              type="submit"
              className="px-3.5 py-2 rounded-md bg-[#141413] text-[#FAF9F6] text-[12.5px] font-medium cursor-pointer"
            >
              Reçeteye Ekle
            </button>
          </div>
        </form>
      )}

      {/* Catalog List */}
      <div className="rounded-xl border hairline bg-white divide-y divide-[#E5E2DC]">
        {catalog.map((item) => (
          <div
            key={item.id}
            className="px-5 py-3.5 flex flex-col sm:flex-row sm:items-center justify-between gap-3 text-[13px]"
          >
            <div className="space-y-1">
              <div className="flex items-center gap-2">
                <span className="font-semibold text-[#141413]">{item.name}</span>
                <span className="text-[11px] px-2 py-0.5 rounded bg-[#FAF9F6] border hairline text-[#78716C]">
                  {KIND_LABELS[item.kind] ?? item.kind}
                </span>
              </div>
              {item.recipes && item.recipes.length > 0 && (
                <div className="flex flex-wrap gap-1.5">
                  {item.recipes.map((r) => (
                    <span
                      key={r.id}
                      className="text-[11px] px-2 py-0.5 rounded bg-[#0F3D2E]/8 text-[#0F3D2E]"
                    >
                      Reçete: {r.quantity} {r.componentItem.unit} {r.componentItem.name}
                    </span>
                  ))}
                </div>
              )}
            </div>

            <div className="flex items-center gap-2.5">
              <span
                className={`font-semibold tabular ${
                  item.stockQty <= item.minStockQty
                    ? "text-[#C2592B]"
                    : "text-[#0F3D2E]"
                }`}
              >
                {item.stockQty} {item.unit}
              </span>
              <button
                type="button"
                onClick={() => handleQuickMovement(item.id, "OUT")}
                className="px-2 py-1 rounded border hairline text-[11px] hover:bg-[#FAF9F6] cursor-pointer"
              >
                -1
              </button>
              <button
                type="button"
                onClick={() => handleQuickMovement(item.id, "IN")}
                className="px-2 py-1 rounded border hairline text-[11px] hover:bg-[#FAF9F6] cursor-pointer"
              >
                +1
              </button>
            </div>
          </div>
        ))}
        {catalog.length === 0 && (
          <div className="p-6 text-center text-[13px] text-[#78716C]">
            Henüz stok kalemi eklenmedi.
          </div>
        )}
      </div>
      {showImportModal && (
        <BulkImportModal
          mode="catalog"
          onClose={() => setShowImportModal(false)}
          onImported={(data) => {
            const added = (data.items ?? []).map((it) => ({
              ...it,
              recipes: [],
            }));
            if (added.length > 0) {
              if (onCatalogBulkImported) {
                onCatalogBulkImported(added);
              } else {
                added.forEach((it) => onCatalogCreated(it));
              }
            }
          }}
          onNotify={onNotify}
        />
      )}
    </div>
  );
}
