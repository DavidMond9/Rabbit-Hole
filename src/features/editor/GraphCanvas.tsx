import { useMemo, useRef, useState } from "react";
import { ArrowUpRight, Compass } from "lucide-react";
import { colors } from "@/components/shared";
import type { MapNode, TopicMap } from "@/lib/types";
import { nextTopic } from "./navigation";
import type { Point } from "./viewport";

interface GraphProps {
  map: TopicMap;
  selectedId?: string;
  onSelect: (node: MapNode) => void;
  zoom: number;
  offset: Point;
  setOffset: (offset: Point) => void;
  canvas: React.RefObject<HTMLDivElement | null>;
}

export function GraphCanvas({ canvas, map, selectedId, onSelect, zoom, offset, setOffset }: GraphProps) {
  const drag = useRef<{ pointerId: number; start: Point } | null>(null);
  const [panning, setPanning] = useState(false);
  const root = map.nodes.find((node) => !node.parentId) ?? { x: 0, y: 0 };
  const edges = useMemo(() => {
    const byId = new Map(map.nodes.map((node) => [node.id, node]));
    return map.nodes.flatMap((node) => {
      const parent = node.parentId && byId.get(node.parentId);
      if (!parent) return [];
      const x1 = parent.x - root.x,
        y1 = parent.y - root.y;
      const x2 = node.x - root.x,
        y2 = node.y - root.y;
      const middle = (x1 + x2) / 2;
      return [
        {
          from: parent.id,
          to: node.id,
          path:
            "M" +
            x1 +
            "," +
            y1 +
            " C" +
            middle +
            "," +
            y1 +
            " " +
            middle +
            "," +
            y2 +
            " " +
            x2 +
            "," +
            y2,
        },
      ];
    });
  }, [map.nodes, root.x, root.y]);

  return (
    <div
      ref={canvas}
      className={panning ? "graph-canvas panning" : "graph-canvas"}
      aria-label="Drag the background to move the map. Use zoom buttons to zoom."
      onPointerDown={(event) => {
        if (!event.isPrimary || event.button !== 0 || (event.target as Element).closest("button, a"))
          return;
        drag.current = {
          pointerId: event.pointerId,
          start: { x: offset.x - event.clientX, y: offset.y - event.clientY },
        };
        event.currentTarget.setPointerCapture(event.pointerId);
        setPanning(true);
      }}
      onPointerMove={(event) => {
        if (event.pointerId !== drag.current?.pointerId) return;
        setOffset({ x: drag.current.start.x + event.clientX, y: drag.current.start.y + event.clientY });
      }}
      onLostPointerCapture={(event) => {
        if (event.pointerId !== drag.current?.pointerId) return;
        drag.current = null;
        setPanning(false);
      }}
    >
      <div
        className="graph-world"
        style={{ top: "50%", transform: `translate(${offset.x}px, ${offset.y}px) scale(${zoom})` }}
      >
        <svg className="graph-edges" overflow="visible" aria-hidden="true">
          {edges.map((edge) => (
            <path
              key={edge.to}
              d={edge.path}
              className={
                selectedId === edge.to || selectedId === edge.from ? "edge active-edge" : "edge"
              }
            />
          ))}
        </svg>
        {map.nodes.map((node) => (
          <button
            key={node.id}
            className={`graph-node ${!node.parentId ? "root-node" : ""} ${selectedId === node.id ? "selected-node" : ""}`}
            style={
              {
                left: node.x - root.x,
                top: node.y - root.y,
                "--node-color": colors[map.category],
              } as React.CSSProperties
            }
            data-topic={node.id}
            aria-keyshortcuts="ArrowUp ArrowDown ArrowLeft ArrowRight Home"
            onKeyDown={(event) => {
              if (event.ctrlKey || event.metaKey || event.altKey || event.shiftKey) return;
              const next = nextTopic(map.nodes, node, event.key);
              if (!next) return;
              event.preventDefault();
              onSelect(next);
              canvas.current
                ?.querySelector<HTMLButtonElement>('[data-topic="' + CSS.escape(next.id) + '"]')
                ?.focus({ preventScroll: true });
            }}
            onClick={() => onSelect(node)}
            aria-pressed={selectedId === node.id}
          >
            <span className="node-type">
              {node.parentId ? (
                <>
                  <span className="node-dot" /> A CONNECTED IDEA
                </>
              ) : (
                <>
                  <Compass size={12} /> THE STARTING POINT
                </>
              )}
            </span>
            <span className="node-title">{node.title}</span>
            <span className="node-bottom">
              {node.sourceUrl ? "Source attached" : "Follow this thought"}
              <ArrowUpRight size={13} />
            </span>
          </button>
        ))}
      </div>
    </div>
  );
}
