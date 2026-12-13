import { ArrowLeft, ArrowRight } from "lucide-react";
import type { MapNode } from "@/lib/types";
import "./connections.css";

export function Connections({
  nodes,
  selected,
  onSelect,
}: {
  nodes: MapNode[];
  selected: MapNode;
  onSelect: (node: MapNode) => void;
}) {
  const parent = nodes.find((item) => item.id === selected.parentId);
  const children = nodes.filter((item) => item.parentId === selected.id);
  if (!parent && !children.length) return null;
  function visit(node: MapNode) {
    onSelect(node);
    const heading = document.getElementById("selected-topic");
    heading?.focus({ preventScroll: true });
    heading?.scrollIntoView({ block: "nearest" });
  }
  return (
    <nav aria-label="Connected topics" className="connections">
      {parent && (
        <button onClick={() => visit(parent)}>
          <ArrowLeft size={15} />
          <span>{parent.title}</span>
        </button>
      )}
      {children.map((node) => (
        <button key={node.id} onClick={() => visit(node)}>
          <span>{node.title}</span>
          <ArrowRight size={15} />
        </button>
      ))}
    </nav>
  );
}
