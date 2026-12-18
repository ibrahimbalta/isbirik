import type { Metadata } from "next";
import { LiveDemoWorkspace } from "@/components/demo/LiveDemoWorkspace";
import { DemoSectorId } from "@/components/demo/demo-data";

export const metadata: Metadata = {
  title: "Canlı Demo Panel — İşbirik",
  description:
    "Kayıt olmadan Mobilya, Oto Servis ve Soba İmalat panellerini canlı deneyin: sürükle-bırak Kanban, Borç Defteri, Çek/Senet, Günlük Kasa ve PDF Teklif.",
};

const VALID_SECTORS: DemoSectorId[] = ["mobilya", "oto_servis", "soba_imalat"];

export default async function DemoPage({
  searchParams,
}: {
  searchParams: Promise<{ sektor?: string }>;
}) {
  const params = await searchParams;
  const raw = params?.sektor as DemoSectorId | undefined;
  const initialSector: DemoSectorId =
    raw && VALID_SECTORS.includes(raw) ? raw : "mobilya";

  return <LiveDemoWorkspace initialSector={initialSector} />;
}
