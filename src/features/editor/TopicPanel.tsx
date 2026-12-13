import type { TopicMap, MapNode, TopicSuggestion } from "@/lib/types";
import { Connections } from "./Connections";
import { Suggestions } from "./Suggestions";
import { colors } from "@/components/shared";
import { ArrowUpRight, ExternalLink, GitBranch, Globe2, Plus, Pencil, Trash2 } from "lucide-react";
import Link from "next/link";

interface PanelProps {
  map: TopicMap;
  selected: MapNode;
  busy: boolean;
  selectNode: (node: MapNode) => void;
  openNodeModal: (mode: "add" | "edit") => void;
  onConnect: (topic: TopicSuggestion) => void;
  onDelete: () => void;
  remix: () => void;
}

export function TopicPanel({
  map,
  selected,
  busy,
  selectNode,
  openNodeModal,
  onConnect,
  onDelete,
  remix,
}: PanelProps) {
  return (
    <aside className="node-sidebar" aria-label="Selected idea details">
      <div className="sidebar-topline">
        <span className="eyebrow">FOLLOW THE THREAD</span>
        <span className="sidebar-icon">
          <GitBranch size={16} />
        </span>
      </div>
      <span className="category-tag" style={{ background: colors[map.category] }}>
        {map.category}
      </span>
      <h2 id="selected-topic" tabIndex={-1}>
        {selected.title}
      </h2>
      <p className="node-description">
        {selected.description ||
          "Every idea is a starting point. Add a note, find a source, or follow a connection to see where this one leads."}
      </p>
      {selected.sourceUrl && (
        <a className="source-link" href={selected.sourceUrl} target="_blank" rel="noreferrer">
          <span className="source-icon">
            <Globe2 size={17} />
          </span>
          <span>
            <small>GO TO THE SOURCE</small>
            <strong>
              {(() => {
                try {
                  return new URL(selected.sourceUrl!).hostname.replace(/^www\./, "");
                } catch {
                  return "Read the source";
                }
              })()}
            </strong>
          </span>
          <ExternalLink size={14} />
        </a>
      )}
      <Connections nodes={map.nodes} selected={selected} onSelect={selectNode} />
      {map.isOwner ? (
        <div className="node-actions">
          <button
            className="button orange full-width"
            disabled={busy}
            onClick={() => openNodeModal("add")}
          >
            <Plus size={16} /> Add a connection
          </button>
          <button
            className="button subtle full-width"
            disabled={busy}
            onClick={() => openNodeModal("edit")}
          >
            <Pencil size={14} /> Edit this idea
          </button>
        </div>
      ) : (
        <div className="readonly-callout">
          <GitBranch size={19} />
          <p>Take this thought in your own direction.</p>
          <button className="button dark full-width" disabled={busy} onClick={remix}>
            Remix to make it yours <ArrowUpRight size={15} />
          </button>
        </div>
      )}
      <Suggestions
        key={selected.id + selected.title}
        topic={selected.title}
        editable={map.isOwner}
        busy={busy}
        onConnect={onConnect}
      />
      {map.isOwner && selected.parentId && (
        <button className="delete-branch" disabled={busy} onClick={onDelete}>
          <Trash2 size={13} /> Remove this branch
        </button>
      )}
      <div className="sidebar-bottom">
        <span className="author-avatar">{map.author.slice(0, 1)}</span>
        <span>
          Mapped by <strong>{map.isOwner ? "you" : map.author}</strong>
          {map.remixOf && (
            <>
              {" "}
              · <Link href={`/map/${map.remixOf}`}>View original</Link>
            </>
          )}
        </span>
      </div>
    </aside>
  );
}
