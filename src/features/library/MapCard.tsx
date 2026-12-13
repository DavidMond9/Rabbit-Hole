import Link from "next/link";
import { ArrowUpRight, GitBranch, LockKeyhole } from "lucide-react";
import { colors } from "@/components/shared";
import type { MapSummary } from "@/lib/types";
import "./cards.css";

type PreviewMap = MapSummary & { previewTitles?: string[] };
const arms = [
  ["a", "M185 93 C130 93 140 43 82 43"],
  ["b", "M185 93 C240 93 230 44 294 44"],
  ["c", "M185 93 C120 93 145 157 69 157"],
  ["d", "M185 93 C260 93 222 158 295 158"],
];

export function MapCard({ map, index }: { map: PreviewMap; index: number }) {
  const labels = (map.previewTitles ?? []).slice(0, arms.length);
  const author = map.isOwner ? "You" : map.author;
  return (
    <Link href={`/map/${encodeURIComponent(map.id)}`} className="map-card">
      <div
        className={`map-preview variant-${index % 3}`}
        style={{ background: colors[map.category] }}
        aria-hidden="true"
      >
        <svg viewBox="0 0 370 198" preserveAspectRatio="none">
          {labels.map((_, i) => (
            <path key={i} d={arms[i][1]} fill="none" stroke="currentColor" strokeWidth="1.4" />
          ))}
          <circle cx="185" cy="93" r="29" fill="var(--paper)" stroke="currentColor" />
          <circle
            cx="185"
            cy="93"
            r="18"
            fill="none"
            stroke="currentColor"
            strokeDasharray="2 4"
            opacity=".3"
          />
          <circle cx="185" cy="93" r="6" fill="currentColor" />
        </svg>
        {labels.map((label, i) => (
          <span key={i} className={`preview-label label-${arms[i][0]}`}>
            {label}
          </span>
        ))}
        <span className="preview-open">
          <ArrowUpRight size={18} />
        </span>
      </div>
      <div className="card-body">
        <div className="card-category">
          <span style={{ background: colors[map.category] }} />
          {map.category}
          {!map.isPublic && (
            <>
              <LockKeyhole size={12} /> Private
            </>
          )}
        </div>
        <h3>{map.title}</h3>
        <p>{map.description || labels.join(" · ") || "Starting topic"}</p>
        <div className="card-footer">
          <span className="author">
            <span className="author-avatar" aria-hidden="true">
              {author.slice(0, 1).toUpperCase()}
            </span>
            {author}
          </span>
          <span>
            <GitBranch size={13} />
            {map.nodeCount} {map.nodeCount === 1 ? "idea" : "ideas"}
          </span>
        </div>
      </div>
    </Link>
  );
}
