import { useState } from "react";
import { Search } from "lucide-react";
import { Modal } from "@/components/shared";
import type { MapNode } from "@/lib/types";
import { findTopics } from "./navigation";

export function TopicFinder({
  nodes,
  onSelect,
}: {
  nodes: MapNode[];
  onSelect: (node: MapNode) => void;
}) {
  const [open, setOpen] = useState(false);
  const [query, setQuery] = useState("");
  const matches = open ? findTopics(nodes, query) : [];
  function choose(node: MapNode) {
    setOpen(false);
    onSelect(node);
  }

  return (
    <>
      <button
        className="icon-button"
        aria-label="Find a topic in this map"
        title="Find a topic"
        onClick={() => {
          setQuery("");
          setOpen(true);
        }}
      >
        <Search size={16} />
      </button>
      {open && (
        <Modal title="Find a topic" onClose={() => setOpen(false)}>
          <form
            onSubmit={(event) => {
              event.preventDefault();
              if (matches.length) choose(matches[0]);
            }}
          >
            <label className="field-label">
              Search titles and notes
              <input autoFocus value={query} onChange={(event) => setQuery(event.target.value)} />
            </label>
          </form>
          <p className="sidebar-help" role="status">
            {matches.length} of {nodes.length} topics
          </p>
          <div className="topic-results">
            {matches.map((node) => (
              <button key={node.id} onClick={() => choose(node)}>
                <strong>{node.title}</strong>
                <span>{node.description}</span>
              </button>
            ))}
          </div>
        </Modal>
      )}
    </>
  );
}
