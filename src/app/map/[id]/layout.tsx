import type { Metadata } from "next";
import { getMap, ApiError } from "@/lib/repository";

export const dynamic = "force-dynamic";

// Crawlers and signed-in editors see the same public-only preview.
// Never put the name or notes of a private map into social metadata.
export async function generateMetadata({ params }: { params: Promise<{ id: string }> }): Promise<Metadata> {
  const { id } = await params;
  try {
    const map = await getMap(id, null);
    const title = map.title + " · Rabbit Hole";
    const description = map.description.slice(0, 180) || "Explore " + map.nodes.length + " connected ideas.";
    return { title, description, openGraph: { title, description, type:"website", siteName:"Rabbit Hole" } };
  } catch (error) {
    if (!(error instanceof ApiError && error.status === 404)) console.error("Unable to load public map metadata");
    return {title:"Map · Rabbit Hole", robots:{index:false, follow:false}};
  }
}

export default function MapLayout({children}:{children:React.ReactNode}) {
  return children;
}
