import type { Metadata } from "next";
import { publicPreview } from "@/lib/maps/queries";

export const dynamic = "force-dynamic";

// Crawlers and signed-in editors see the same public-only preview.
// Never put the name or notes of a private map into social metadata.
export async function generateMetadata({
  params,
}: {
  params: Promise<{ id: string }>;
}): Promise<Metadata> {
  const { id } = await params;
  try {
    const map = await publicPreview(id);
    if (!map) return { title: "Map · Rabbit Hole", robots: { index: false, follow: false } };
    const title = map.title + " · Rabbit Hole";
    const description = map.description || "Explore these connected ideas on Rabbit Hole.";
    return {
      title,
      description,
      openGraph: { title, description, type: "website", siteName: "Rabbit Hole" },
    };
  } catch {
    console.error("Unable to load public map metadata");
    return { title: "Map · Rabbit Hole", robots: { index: false, follow: false } };
  }
}

export default function MapLayout({ children }: { children: React.ReactNode }) {
  return children;
}
