import Link from "next/link";
import { ArrowLeft, ChevronRight, Globe2, GitBranch, LockKeyhole, Share2 } from "lucide-react";
import { Logo, Spinner } from "@/components/shared";
import { ExportMenu } from "./ExportMenu";
import type { TopicMap } from "@/lib/types";

export function MapHeader({
  map,
  busy,
  remix,
  onShare,
}: {
  map: TopicMap;
  busy: boolean;
  remix: () => void;
  onShare: () => void;
}) {
  return (
    <header className="map-header">
      <div className="map-header-left">
        <Logo compact />
        <span className="header-separator" />
        <Link href="/" className="back-link">
          <ArrowLeft size={15} /> Discover
        </Link>
        <ChevronRight size={13} className="muted" />
        <span className="map-header-title">{map.title}</span>
        <span className="visibility-label">
          {map.isPublic ? (
            <>
              <Globe2 size={12} /> Public
            </>
          ) : (
            <>
              <LockKeyhole size={12} /> Private
            </>
          )}
        </span>
      </div>
      <div className="map-header-actions">
        <ExportMenu map={map} />
        <button
          className={map.isOwner ? "button subtle small" : "icon-button"}
          disabled={busy}
          onClick={onShare}
          aria-label="Share map"
        >
          <Share2 size={15} />
          {map.isOwner && <span>Share map</span>}
        </button>
        {!map.isOwner && (
          <button className="button orange small" disabled={busy} onClick={remix}>
            {busy ? <Spinner /> : <GitBranch size={15} />}
            <span>Remix this map</span>
          </button>
        )}
        <Link className="avatar-button" href="/?scope=mine" aria-label="Back to your workspace">
          {map.isOwner ? "Y" : map.author.slice(0, 1)}
        </Link>
      </div>
    </header>
  );
}
