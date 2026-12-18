"use client";

import React, { useState } from "react";
import { Download, FileSpreadsheet, Upload, X, CheckCircle2 } from "lucide-react";
import { readSheet } from "read-excel-file/browser";

interface BulkImportModalProps {
  mode: "customers" | "catalog";
  onClose: () => void;
  onImported: (data: {
    imported: number;
    skipped: number;
    customers?: { id: string; name: string; phone: string | null; type: string }[];
    items?: {
      id: string;
      name: string;
      kind: string;
      unit: string;
      stockQty: number;
      minStockQty: number;
      unitPrice: number;
    }[];
  }) => void;
  onNotify: (msg: string) => void;
}

function normalizeHeader(h: string): string {
  return h
    .trim()
    .toLocaleLowerCase("tr-TR")
    .replace(/ı/g, "i")
    .replace(/İ/g, "i")
    .replace(/ş/g, "s")
    .replace(/ğ/g, "g")
    .replace(/ü/g, "u")
    .replace(/ö/g, "o")
    .replace(/ç/g, "c")
    .replace(/[^a-z0-9 ]+/g, " ")
    .trim();
}

function parseTurkishNumber(val: unknown): number {
  if (typeof val === "number" && !Number.isNaN(val)) return val;
  const s = String(val ?? "")
    .replace(/[₺\s]/g, "")
    .trim();
  if (!s) return 0;
  // Handle "1.250,50" -> "1250.50"
  if (s.includes(",") && s.includes(".")) {
    return Number(s.replace(/\./g, "").replace(",", ".")) || 0;
  }
  if (s.includes(",")) {
    return Number(s.replace(",", ".")) || 0;
  }
  return Number(s) || 0;
}

function splitDelimitedLine(line: string, delimiter: string): string[] {
  const out: string[] = [];
  let cur = "";
  let inQuotes = false;
  for (let i = 0; i < line.length; i++) {
    const ch = line[i];
    if (ch === '"') {
      if (inQuotes && line[i + 1] === '"') {
        cur += '"';
        i++;
      } else {
        inQuotes = !inQuotes;
      }
    } else if (ch === delimiter && !inQuotes) {
      out.push(cur.trim());
      cur = "";
    } else {
      cur += ch;
    }
  }
  out.push(cur.trim());
  return out;
}

function parseDelimitedText(text: string): string[][] {
  const cleaned = text.replace(/^\uFEFF/, "").trim();
  if (!cleaned) return [];
  const lines = cleaned.split(/\r?\n/).filter((l) => l.trim().length > 0);
  if (lines.length === 0) return [];
  const sample = lines[0];
  const tabs = (sample.match(/\t/g) ?? []).length;
  const semis = (sample.match(/;/g) ?? []).length;
  const commas = (sample.match(/,/g) ?? []).length;
  const delimiter = tabs >= semis && tabs >= commas && tabs > 0
    ? "\t"
    : semis >= commas && semis > 0
      ? ";"
      : ",";
  return lines.map((l) => splitDelimitedLine(l, delimiter));
}

function mapCustomerRows(matrix: string[][]) {
  if (matrix.length === 0) return [];
  const firstNorm = matrix[0].map(normalizeHeader);
  const looksLikeHeader = firstNorm.some((h) =>
    ["ad", "isim", "musteri", "firma", "name", "telefon", "tel", "gsm", "phone", "eposta", "email"].some((k) =>
      h.includes(k)
    )
  );
  const startIdx = looksLikeHeader ? 1 : 0;

  let nameCol = 0;
  let phoneCol = 1;
  let emailCol = -1;
  let addressCol = -1;
  let taxCol = -1;
  let typeCol = -1;

  if (looksLikeHeader) {
    firstNorm.forEach((h, i) => {
      if (["ad", "isim", "musteri", "firma", "unvan", "name"].some((k) => h.includes(k))) nameCol = i;
      else if (["tel", "gsm", "cep", "phone", "numara"].some((k) => h.includes(k))) phoneCol = i;
      else if (["mail", "eposta", "e posta"].some((k) => h.includes(k))) emailCol = i;
      else if (["adres", "address"].some((k) => h.includes(k))) addressCol = i;
      else if (["vergi", "vkn", "tc", "tax"].some((k) => h.includes(k))) taxCol = i;
      else if (["tip", "tur", "type"].some((k) => h.includes(k))) typeCol = i;
    });
  }

  return matrix
    .slice(startIdx)
    .map((cells) => {
      const name = String(cells[nameCol] ?? "").trim();
      if (name.length < 2) return null;
      const rawType = typeCol >= 0 ? normalizeHeader(String(cells[typeCol] ?? "")) : "";
      const type = rawType.includes("tedarik")
        ? "SUPPLIER"
        : rawType.includes("bayi")
          ? "DEALER"
          : rawType.includes("kurum") || rawType.includes("firma") || rawType.includes("sirket")
            ? "COMPANY"
            : "INDIVIDUAL";

      return {
        name,
        phone: String(cells[phoneCol] ?? "").trim() || undefined,
        email: emailCol >= 0 ? String(cells[emailCol] ?? "").trim() || undefined : undefined,
        address: addressCol >= 0 ? String(cells[addressCol] ?? "").trim() || undefined : undefined,
        taxInfo: taxCol >= 0 ? String(cells[taxCol] ?? "").trim() || undefined : undefined,
        type,
      };
    })
    .filter((r): r is NonNullable<typeof r> => r !== null)
    .slice(0, 500);
}

function mapCatalogRows(matrix: string[][]) {
  if (matrix.length === 0) return [];
  const firstNorm = matrix[0].map(normalizeHeader);
  const looksLikeHeader = firstNorm.some((h) =>
    ["urun", "ad", "isim", "name", "malzeme", "stok", "fiyat", "birim", "kod", "sku"].some((k) =>
      h.includes(k)
    )
  );
  const startIdx = looksLikeHeader ? 1 : 0;

  let nameCol = 0;
  let unitCol = 1;
  let stockCol = 2;
  let priceCol = 3;
  let minCol = -1;
  let costCol = -1;
  let skuCol = -1;
  let kindCol = -1;

  if (looksLikeHeader) {
    unitCol = -1;
    stockCol = -1;
    priceCol = -1;
    firstNorm.forEach((h, i) => {
      if (["urun", "stok adi", "kalem", "malzeme", "ad", "isim", "name"].some((k) => h === k || (h.includes(k) && !h.includes("min") && !h.includes("miktar")))) {
        if (!h.includes("kod") && !h.includes("birim") && !h.includes("fiyat")) nameCol = i;
      } else if (["birim", "unit"].some((k) => h.includes(k))) unitCol = i;
      else if (["kritik", "min"].some((k) => h.includes(k))) minCol = i;
      else if (["stok", "miktar", "adet", "qty"].some((k) => h.includes(k))) stockCol = i;
      else if (["maliyet", "alis", "cost"].some((k) => h.includes(k))) costCol = i;
      else if (["fiyat", "satis", "tutar", "price"].some((k) => h.includes(k))) priceCol = i;
      else if (["sku", "kod", "barkod"].some((k) => h.includes(k))) skuCol = i;
      else if (["tur", "tip", "kind"].some((k) => h.includes(k))) kindCol = i;
    });
  }

  return matrix
    .slice(startIdx)
    .map((cells) => {
      const name = String(cells[nameCol] ?? "").trim();
      if (name.length < 2) return null;
      const rawKind = kindCol >= 0 ? normalizeHeader(String(cells[kindCol] ?? "")) : "";
      const kind = rawKind.includes("ham")
        ? "RAW_MATERIAL"
        : rawKind.includes("parca") || rawKind.includes("yedek")
          ? "PART"
          : rawKind.includes("hizmet")
            ? "SERVICE"
            : "PRODUCT";

      return {
        name,
        sku: skuCol >= 0 ? String(cells[skuCol] ?? "").trim() || undefined : undefined,
        kind,
        unit: unitCol >= 0 ? String(cells[unitCol] ?? "").trim() || "adet" : "adet",
        stockQty: stockCol >= 0 ? Math.max(0, parseTurkishNumber(cells[stockCol])) : 0,
        minStockQty: minCol >= 0 ? Math.max(0, parseTurkishNumber(cells[minCol])) : 5,
        unitPrice: priceCol >= 0 ? Math.max(0, parseTurkishNumber(cells[priceCol])) : 0,
        costPrice: costCol >= 0 ? Math.max(0, parseTurkishNumber(cells[costCol])) : 0,
      };
    })
    .filter((r): r is NonNullable<typeof r> => r !== null)
    .slice(0, 500);
}

export function BulkImportModal({
  mode,
  onClose,
  onImported,
  onNotify,
}: BulkImportModalProps) {
  const [pasteText, setPasteText] = useState("");
  const [fileName, setFileName] = useState<string | null>(null);
  const [parsedMatrix, setParsedMatrix] = useState<string[][]>([]);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const isCustomer = mode === "customers";
  const mappedRows = isCustomer
    ? mapCustomerRows(parsedMatrix)
    : mapCatalogRows(parsedMatrix);

  function handleDownloadTemplate() {
    const csv = isCustomer
      ? "\uFEFFAd Soyad / Firma;Telefon;E-posta;Adres;Vergi Bilgisi\r\nAhmet Yılmaz;0532 111 22 33;ahmet@ornek.com;Merkez Mah. No:12;12345678901\r\nÖrnek Mobilya Ltd.;0212 555 44 33;;Sanayi Sitesi B Blok;9876543210\r\n"
      : "\uFEFFÜrün / Malzeme Adı;Birim;Stok Miktarı;Satış Fiyatı;Kritik Stok;SKU / Barkod\r\nBeyaz MDF Plaka 18mm;adet;45;1450;10;MDF-18-BYZ\r\nMenteşe Yavaşlatıcılı;adet;120;65;25;MNT-01\r\n";
    const blob = new Blob([csv], { type: "text/csv;charset=utf-8;" });
    const url = URL.createObjectURL(blob);
    const a = document.createElement("a");
    a.href = url;
    a.download = isCustomer ? "isbirik-musteri-sablonu.csv" : "isbirik-stok-sablonu.csv";
    a.click();
    URL.revokeObjectURL(url);
  }

  async function handleFileChange(e: React.ChangeEvent<HTMLInputElement>) {
    const file = e.target.files?.[0];
    if (!file) return;
    setError(null);
    setFileName(file.name);
    setPasteText("");

    try {
      const lower = file.name.toLowerCase();
      if (lower.endsWith(".xlsx")) {
        const sheet = await readSheet(file);
        const matrix = sheet
          .map((row) => row.map((cell) => (cell === null || cell === undefined ? "" : String(cell))))
          .filter((row) => row.some((c) => c.trim().length > 0));
        setParsedMatrix(matrix);
      } else {
        const text = await file.text();
        setParsedMatrix(parseDelimitedText(text));
      }
    } catch {
      setError("Dosya okunamadı. Lütfen .xlsx, .csv veya .txt formatında bir dosya yükleyin.");
      setParsedMatrix([]);
    }
    e.target.value = "";
  }

  function handlePasteChange(val: string) {
    setPasteText(val);
    setFileName(null);
    setError(null);
    setParsedMatrix(parseDelimitedText(val));
  }

  async function handleSubmit() {
    if (mappedRows.length === 0) {
      setError("İçe aktarılacak geçerli satır bulunamadı.");
      return;
    }
    setLoading(true);
    setError(null);
    try {
      const endpoint = isCustomer
        ? "/api/v1/customers/import"
        : "/api/v1/catalog/import";
      const res = await fetch(endpoint, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ rows: mappedRows }),
      });
      const json = await res.json();
      if (!res.ok) {
        setError(json?.error?.message ?? "İçe aktarma başarısız.");
        return;
      }
      onImported(json);
      onNotify(
        `${json.imported} kayıt eklendi${json.skipped > 0 ? `, ${json.skipped} kayıt zaten mevcut olduğu için atlandı.` : "."}`
      );
      onClose();
    } catch {
      setError("Sunucuya bağlanılamadı.");
    } finally {
      setLoading(false);
    }
  }

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center bg-[#141413]/55 backdrop-blur-[2px] p-4 overflow-y-auto">
      <div className="w-full max-w-2xl rounded-2xl bg-white border hairline shadow-2xl overflow-hidden my-6">
        <div className="px-6 py-4 bg-[#FAF9F6] border-b hairline flex items-center justify-between gap-3">
          <div className="flex items-center gap-2.5">
            <FileSpreadsheet className="w-5 h-5 text-[#0F3D2E]" />
            <div>
              <h3 className="text-[16px] font-bold text-[#141413]">
                {isCustomer
                  ? "Excel / CSV'den Toplu Müşteri Yükle"
                  : "Excel / CSV'den Toplu Ürün & Stok Yükle"}
              </h3>
              <p className="text-[11.5px] text-[#78716C]">
                Tek seferde 500 satıra kadar `.xlsx`, `.csv` yükleyebilir veya Excel&apos;den kopyalayıp yapıştırabilirsiniz.
              </p>
            </div>
          </div>
          <button
            type="button"
            onClick={onClose}
            className="p-1 text-[#78716C] hover:text-[#141413] cursor-pointer"
          >
            <X className="w-4 h-4" />
          </button>
        </div>

        <div className="p-6 space-y-4 max-h-[78vh] overflow-y-auto">
          {error && (
            <div className="p-3 rounded-md bg-[#C2592B]/10 border border-[#C2592B]/30 text-[12px] text-[#C2592B]">
              {error}
            </div>
          )}

          <div className="flex flex-wrap items-center justify-between gap-3 p-4 rounded-xl bg-[#FAF9F6] border hairline">
            <label className="inline-flex items-center gap-2 px-4 py-2 rounded-lg bg-[#0F3D2E] hover:bg-[#0B2E22] text-white text-[12.5px] font-medium cursor-pointer">
              <Upload className="w-4 h-4" />
              Excel (.xlsx) veya CSV Seç
              <input
                type="file"
                accept=".xlsx,.csv,.tsv,.txt"
                onChange={handleFileChange}
                className="hidden"
              />
            </label>
            <button
              type="button"
              onClick={handleDownloadTemplate}
              className="inline-flex items-center gap-1.5 px-3 py-2 rounded-lg border hairline bg-white hover:bg-[#EFECE6] text-[12px] font-medium text-[#141413] cursor-pointer"
            >
              <Download className="w-3.5 h-3.5 text-[#0F3D2E]" />
              Örnek Şablon İndir
            </button>
            {fileName && (
              <div className="w-full text-[12px] text-[#0F3D2E] font-medium flex items-center gap-1.5">
                <CheckCircle2 className="w-4 h-4" />
                Seçilen dosya: {fileName}
              </div>
            )}
          </div>

          <div>
            <label className="block text-[12px] font-medium text-[#57534E] mb-1">
              Veya Excel&apos;den / Defter Listenizden Kopyalayıp Buraya Yapıştırın
            </label>
            <textarea
              rows={4}
              value={pasteText}
              onChange={(e) => handlePasteChange(e.target.value)}
              placeholder={
                isCustomer
                  ? "Ahmet Yılmaz;0532 111 22 33\nAyşe Demir;0533 444 55 66"
                  : "Beyaz MDF Plaka;adet;45;1450\nMenteşe Yavaşlatıcılı;adet;120;65"
              }
              className="w-full rounded-lg border hairline px-3 py-2 text-[12px] font-mono focus:outline-none focus:border-[#0F3D2E]"
            />
          </div>

          {mappedRows.length > 0 && (
            <div className="space-y-2">
              <div className="text-[12px] font-semibold text-[#0F3D2E]">
                Önizleme: Toplam {mappedRows.length} kayıt içe aktarılmaya hazır (ilk 5 satır)
              </div>
              <div className="rounded-lg border hairline overflow-x-auto">
                <table className="w-full text-[12px] text-left">
                  <thead className="bg-[#FAF9F6] border-b hairline text-[#78716C]">
                    {isCustomer ? (
                      <tr>
                        <th className="py-2 px-3">Ad / Firma</th>
                        <th className="py-2 px-3">Telefon</th>
                        <th className="py-2 px-3">E-posta</th>
                      </tr>
                    ) : (
                      <tr>
                        <th className="py-2 px-3">Ürün / Malzeme</th>
                        <th className="py-2 px-3">Birim</th>
                        <th className="py-2 px-3">Stok</th>
                        <th className="py-2 px-3">Fiyat</th>
                      </tr>
                    )}
                  </thead>
                  <tbody className="divide-y divide-[#E5E2DC]">
                    {mappedRows.slice(0, 5).map((r, i) => (
                      <tr key={i}>
                        {isCustomer ? (
                          <>
                            <td className="py-1.5 px-3 font-medium">{r.name}</td>
                            <td className="py-1.5 px-3 text-[#57534E]">
                              {"phone" in r ? r.phone || "—" : "—"}
                            </td>
                            <td className="py-1.5 px-3 text-[#57534E]">
                              {"email" in r ? r.email || "—" : "—"}
                            </td>
                          </>
                        ) : (
                          <>
                            <td className="py-1.5 px-3 font-medium">{r.name}</td>
                            <td className="py-1.5 px-3 text-[#57534E]">
                              {"unit" in r ? r.unit : "adet"}
                            </td>
                            <td className="py-1.5 px-3 tabular">
                              {"stockQty" in r ? r.stockQty : 0}
                            </td>
                            <td className="py-1.5 px-3 tabular">
                              ₺{"unitPrice" in r ? Number(r.unitPrice ?? 0).toLocaleString("tr-TR") : "0"}
                            </td>
                          </>
                        )}
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
              <p className="text-[11px] text-[#78716C]">
                Aynı isimde zaten kayıtlı olanlar otomatik atlanır, çift kayıt oluşmaz.
              </p>
            </div>
          )}

          <div className="flex items-center justify-end gap-2 pt-2 border-t hairline">
            <button
              type="button"
              onClick={onClose}
              className="px-4 py-2 rounded-md border hairline text-[12.5px] font-medium text-[#57534E] cursor-pointer"
            >
              Vazgeç
            </button>
            <button
              disabled={loading || mappedRows.length === 0}
              type="button"
              onClick={handleSubmit}
              className="px-5 py-2 rounded-md bg-[#C2592B] hover:bg-[#A64820] disabled:opacity-50 text-white text-[12.5px] font-semibold cursor-pointer"
            >
              {loading
                ? "Yükleniyor..."
                : `${mappedRows.length} Kaydı İçeri Aktar`}
            </button>
          </div>
        </div>
      </div>
    </div>
  );
}
