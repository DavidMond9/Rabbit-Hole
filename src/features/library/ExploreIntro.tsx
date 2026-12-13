import { useRouter } from "next/navigation";
import { ArrowDown, ArrowRight, Shuffle } from "lucide-react";
import { HeroMap } from "./HeroMap";
import type { MapSummary } from "@/lib/types";

export function ExploreIntro({ maps, onCreate }: { maps: MapSummary[]; onCreate: () => void }) {
  const router = useRouter();
  function surprise() {
    const choice = maps[Math.floor(Math.random() * maps.length)];
    if (choice) router.push(`/map/${encodeURIComponent(choice.id)}`);
  }

  return (
    <section className="hero">
      <div className="hero-copy">
        <div className="eyebrow">
          <span className="little-star">✳</span> FOR THE ENDLESSLY CURIOUS
        </div>
        <h1>
          Follow your curiosity.
          <br />
          <em>See where it leads.</em>
        </h1>
        <p>
          Explore an idea one connection at a time.
          <br className="desktop-break" /> Follow the sources, then remix a map to take it
          <br className="desktop-break" /> in your own direction.
        </p>
        <div className="hero-actions">
          <button className="button orange" onClick={onCreate}>
            Start a rabbit hole <ArrowRight size={17} />
          </button>
          <a href="#explore" className="text-button">
            Explore maps <ArrowDown size={15} />
          </a>
        </div>
        <div className="hero-caption">
          {maps.length > 0 ? (
            <button
              className="text-button"
              onClick={surprise}
              title="Open a random map from the results below"
            >
              <Shuffle size={15} /> Surprise me
            </button>
          ) : (
            <span>One question can take you anywhere.</span>
          )}
        </div>
      </div>
      <HeroMap />
    </section>
  );
}
