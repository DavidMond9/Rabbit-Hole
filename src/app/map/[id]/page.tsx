"use client";

import { Connections } from "@/features/editor/Connections";
import { Suggestions } from "@/features/editor/Suggestions";
import { centerViewport, fitViewport } from "@/features/editor/viewport";
import { GraphCanvas } from "@/features/editor/GraphCanvas";
import { TopicFinder } from "@/features/editor/TopicFinder";
import "@/features/editor/editor.css";
import { branchSize, linkedTopic } from "@/features/editor/navigation";
import { ExportMenu } from "@/features/editor/ExportMenu";
import { ShareDialog } from "@/features/editor/ShareDialog";
import { DetailsDialog } from "@/features/editor/DetailsDialog";
import Link from "next/link";
import { useParams, useRouter } from "next/navigation";
import { useEffectEvent, useEffect, useLayoutEffect, useRef, useState } from "react";
import {
  ArrowLeft,
  ArrowUpRight,
  Check,
  ChevronRight,
  Compass,
  ExternalLink,
  GitBranch,
  Globe2,
  LockKeyhole,
  LocateFixed,
  Maximize,
  Minus,
  MousePointer2,
  Pencil,
  Plus,
  Share2,
  Trash2,
  X,
} from "lucide-react";
import { api, colors, Logo, Modal, Notice, Spinner } from "@/components/shared";
import type { MapNode, TopicMap, TopicSuggestion } from "@/lib/types";

type NodeForm = { title: string; description: string; sourceUrl: string };
const blankForm: NodeForm = { title: "", description: "", sourceUrl: "" };

export default function MapPage() {
  const { id } = useParams<{ id: string }>();
  const router = useRouter();
  const [map, setMap] = useState<TopicMap | null>(null);
  const [selectedId, setSelectedId] = useState<string | null>(null);
  const [error, setError] = useState("");
  const [busy, setBusy] = useState(false);
  const [message, setMessage] = useState("");
  const [zoom, setZoom] = useState(0.85);
  const [offset, setOffset] = useState({ x: 0, y: 0 });
  const [nodeModal, setNodeModal] = useState<"add" | "edit" | null>(null);
  const [form, setForm] = useState<NodeForm>(blankForm);
  const [formError, setFormError] = useState("");
  const [share, setShare] = useState(false);
  const [confirmDelete, setConfirmDelete] = useState<"branch" | "map" | null>(null);
  const [editMap, setEditMap] = useState(false);
  const canvas = useRef<HTMLDivElement>(null);
  const selected = map?.nodes.find((node) => node.id === selectedId) || map?.nodes[0];
  const rootNode = map?.nodes.find((node) => !node.parentId);

  useEffect(() => {
    let alive = true;
    setError("");
    setMap(null);
    api<{ map: TopicMap }>(`/api/maps/${id}`)
      .then((data) => {
        if (!alive) return;
        setMap(data.map);
        setSelectedId(data.map.nodes.find((node) => !node.parentId)?.id || null);
      })
      .catch((e) => {
        if (alive) setError(e instanceof Error ? e.message : "Unable to load map.");
      });
    return () => {
      alive = false;
    };
  }, [id]);

  useEffect(() => {
    if (message) {
      const timeout = setTimeout(() => setMessage(""), 4500);
      return () => clearTimeout(timeout);
    }
  }, [message]);

  async function mutate(url: string, method: string, body?: unknown) {
    setBusy(true);
    setError("");
    try {
      const data = await api<{ map: TopicMap }>(url, {
        method,
        body: body === undefined ? undefined : JSON.stringify(body),
      });
      setMap(data.map);
      return data.map;
    } catch (e) {
      setError(e instanceof Error ? e.message : "Unable to save your changes.");
      return null;
    } finally {
      setBusy(false);
    }
  }

  async function remix() {
    setBusy(true);
    setError("");
    try {
      const data = await api<{ map: TopicMap }>(`/api/maps/${id}/remix`, { method: "POST" });
      router.push(`/map/${data.map.id}`);
    } catch (e) {
      setError(e instanceof Error ? e.message : "Unable to remix map.");
      setBusy(false);
    }
  }

  function openNodeModal(mode: "add" | "edit") {
    if (!selected) return;
    setForm(
      mode === "edit"
        ? {
            title: selected.title,
            description: selected.description,
            sourceUrl: selected.sourceUrl || "",
          }
        : blankForm,
    );
    setFormError("");
    setNodeModal(mode);
  }

  async function saveNode(event: React.FormEvent) {
    event.preventDefault();
    if (!map || !selected) return;
    setBusy(true);
    setFormError("");
    const isAdd = nodeModal === "add";
    // Let the database transaction place the branch against the latest graph.
    const body = {
      ...form,
      title: form.title.trim(),
      sourceUrl: form.sourceUrl.trim() || null,
      ...(isAdd ? { parentId: selected.id } : {}),
    };
    try {
      const data = await api<{ map: TopicMap }>(
        `/api/maps/${id}/nodes${isAdd ? "" : `/${selected.id}`}`,
        { method: isAdd ? "POST" : "PATCH", body: JSON.stringify(body) },
      );
      setMap(data.map);
      setNodeModal(null);
      if (isAdd) {
        const added = data.map.nodes.find((node) => !map.nodes.some((old) => old.id === node.id));
        if (added) selectNode(added);
      }
      setMessage(isAdd ? "A new connection, saved." : "Your idea has been updated.");
    } catch (e) {
      setFormError(e instanceof Error ? e.message : "Unable to save this idea.");
    } finally {
      setBusy(false);
    }
  }

  function selectNode(node: MapNode) {
    setSelectedId(node.id);
    const hash = "#topic=" + encodeURIComponent(node.id);
    if (window.location.hash !== hash) window.history.replaceState(window.history.state, "", hash);
    if (!rootNode) return;
    const view = centerViewport(node, rootNode, zoom);
    setZoom(view.zoom);
    setOffset(view.offset);
  }

  function zoomBy(factor: number) {
    const next = Math.min(1.8, Math.max(0.0001, zoom * factor));
    setOffset({ x: (offset.x * next) / zoom, y: (offset.y * next) / zoom });
    setZoom(next);
  }

  function useSuggestion(suggestion: TopicSuggestion) {
    setForm(suggestion);
    setFormError("");
    setNodeModal("add");
  }

  async function deleteItem() {
    if (!map || !selected) return;
    setBusy(true);
    setFormError("");
    try {
      if (confirmDelete === "map") {
        await api(`/api/maps/${id}`, { method: "DELETE" });
        router.push("/");
      } else {
        const data = await api<{ map: TopicMap }>(`/api/maps/${id}/nodes/${selected.id}`, {
          method: "DELETE",
        });
        setMap(data.map);
        const parent = data.map.nodes.find((node) => node.id === selected.parentId) ?? rootNode;
        if (parent) selectNode(parent);
        setConfirmDelete(null);
        setMessage("Branch removed.");
      }
    } catch (e) {
      setFormError(e instanceof Error ? e.message : "Unable to delete.");
    } finally {
      setBusy(false);
    }
  }

  function fitMap() {
    if (!map || !canvas.current) return;
    const view = fitViewport(map.nodes, canvas.current.getBoundingClientRect());
    setZoom(view.zoom);
    setOffset(view.offset);
  }

  const resizeMap = useEffectEvent(() => {
    if (!map) return;
    const linked = linkedTopic(map.nodes, window.location.hash);
    if (linked) selectNode(linked);
    else fitMap();
  });
  useLayoutEffect(() => {
    const surface = canvas.current;
    if (!map || !surface) return;
    resizeMap();
    const observer = new ResizeObserver(() => resizeMap());
    observer.observe(surface);
    const follow = () => resizeMap();
    window.addEventListener("hashchange", follow);
    return () => {
      observer.disconnect();
      window.removeEventListener("hashchange", follow);
    };
  }, [map?.id]);

  if (!map)
    return (
      <>
        <header className="site-header">
          <div className="header-inner">
            <Logo />
            <Link href="/" className="text-button">
              <ArrowLeft size={16} /> Back to discover
            </Link>
          </div>
        </header>
        <div className="map-loading">
          {error ? (
            <>
              <Compass size={40} />
              <h1>This trail isn’t available.</h1>
              <Notice message={error} />
              <Link href="/" className="button dark">
                Explore other maps
              </Link>
            </>
          ) : (
            <>
              <Spinner />
              <p>Finding the connections…</p>
            </>
          )}
        </div>
      </>
    );

  return (
    <div className="map-app">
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
            onClick={() => {
              setError("");
              setShare(true);
            }}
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
      <div className="map-body">
        <section className="map-workspace" aria-label="Interactive topic map">
          <div className="map-heading-overlay">
            <span className="eyebrow">
              {map.category} <span> / </span> {map.nodes.length} CONNECTED IDEAS
            </span>
            <div className="map-heading-title">
              <h1>{map.title}</h1>
              {map.isOwner && (
                <button
                  className="icon-button"
                  aria-label="Edit map details"
                  onClick={() => {
                    setError("");
                    setEditMap(true);
                  }}
                >
                  <Pencil size={15} />
                </button>
              )}
            </div>
            <p>{map.description}</p>
          </div>
          <GraphCanvas
            canvas={canvas}
            map={map}
            selectedId={selected?.id}
            onSelect={selectNode}
            offset={offset}
            setOffset={setOffset}
            zoom={zoom}
          />
          <div className="canvas-bottom">
            <div className="canvas-hint">
              <MousePointer2 size={14} />
              <span>Drag to pan · ← → parent/child · ↑ ↓ siblings</span>
            </div>
            <div className="canvas-controls">
              <TopicFinder nodes={map.nodes} onSelect={selectNode} />
              <button className="icon-button" aria-label="Zoom out" onClick={() => zoomBy(0.8)}>
                <Minus size={17} />
              </button>
              <span>{Math.round(zoom * 100)}%</span>
              <button className="icon-button" aria-label="Zoom in" onClick={() => zoomBy(1.25)}>
                <Plus size={17} />
              </button>
              <span className="control-divider" />
              <button
                className="icon-button"
                aria-label="Center selected idea"
                onClick={() => selected && selectNode(selected)}
              >
                <LocateFixed size={16} />
              </button>
              <button className="icon-button" aria-label="Fit all ideas on screen" onClick={fitMap}>
                <Maximize size={16} />
              </button>
            </div>
          </div>
        </section>
        <aside className="node-sidebar" aria-label="Selected idea details">
          {selected && (
            <>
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
                onConnect={useSuggestion}
              />
              {map.isOwner && selected.parentId && (
                <button
                  className="delete-branch"
                  disabled={busy}
                  onClick={() => {
                    setConfirmDelete("branch");
                    setFormError("");
                  }}
                >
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
            </>
          )}
        </aside>
      </div>
      {error && !share && !editMap && (
        <div className="floating-error">
          <Notice message={error} />
          <button className="icon-button" onClick={() => setError("")} aria-label="Dismiss error">
            <X size={16} />
          </button>
        </div>
      )}
      {message && (
        <div className="toast" role="status">
          <Check size={16} />
          {message}
        </div>
      )}
      {nodeModal && (
        <Modal
          title={nodeModal === "add" ? "One thought leads to…" : "Give this idea a little more shape."}
          onClose={() => {
            if (!busy) setNodeModal(null);
          }}
        >
          <p className="modal-description">
            {nodeModal === "add"
              ? `Add a connection to “${selected?.title}”.`
              : "Add context and a source so others can follow your thinking."}
          </p>
          <form onSubmit={saveNode}>
            <label className="field-label">
              Idea
              <input
                autoFocus
                required
                maxLength={120}
                value={form.title}
                placeholder="What’s the connection?"
                onChange={(event) => setForm({ ...form, title: event.target.value })}
              />
            </label>
            <label className="field-label">
              Notes <span>optional</span>
              <textarea
                rows={4}
                maxLength={3000}
                value={form.description}
                placeholder="What makes this interesting?"
                onChange={(event) => setForm({ ...form, description: event.target.value })}
              />
            </label>
            <label className="field-label">
              Source link <span>optional</span>
              <input
                type="url"
                maxLength={2048}
                placeholder="https://…"
                value={form.sourceUrl}
                onChange={(event) => setForm({ ...form, sourceUrl: event.target.value })}
              />
            </label>
            {formError && <Notice message={formError} />}
            <button className="button orange full-width" disabled={busy || !form.title.trim()}>
              {busy ? <Spinner /> : <GitBranch size={16} />}{" "}
              {nodeModal === "add" ? "Connect this idea" : "Save changes"}
            </button>
          </form>
        </Modal>
      )}
      {share && (
        <ShareDialog
          map={map}
          busy={busy}
          error={error}
          onToggle={() => mutate(`/api/maps/${id}`, "PATCH", { isPublic: !map.isPublic })}
          onClose={() => {
            setShare(false);
            setError("");
          }}
        />
      )}
      {confirmDelete && selected && (
        <Modal
          title={confirmDelete === "branch" ? "Remove this branch?" : "Delete this rabbit hole?"}
          onClose={() => {
            if (!busy) setConfirmDelete(null);
          }}
        >
          <p className="modal-description" style={{ overflowWrap: "anywhere" }}>
            {confirmDelete === "branch"
              ? `Removing “${selected.title}” will delete ${branchSize(map.nodes, selected.id)} topic(s), including this idea and all its descendants.`
              : `Deleting “${map.title}” will remove all ${map.nodes.length} topic(s).`}{" "}
            This cannot be undone.
          </p>
          {formError && <Notice message={formError} />}
          <div className="modal-actions">
            <button disabled={busy} className="button subtle" onClick={() => setConfirmDelete(null)}>
              Keep exploring
            </button>
            <button className="button danger" disabled={busy} onClick={deleteItem}>
              {busy ? <Spinner /> : <Trash2 size={16} />} Delete {confirmDelete}
            </button>
          </div>
        </Modal>
      )}
      {editMap && (
        <DetailsDialog
          map={map}
          busy={busy}
          error={error}
          onSave={async (changes) => {
            const result = await mutate(`/api/maps/${id}`, "PATCH", changes);
            if (result) setEditMap(false);
          }}
          onClose={() => {
            if (!busy) {
              setEditMap(false);
              setError("");
            }
          }}
          onDelete={() => {
            setEditMap(false);
            setConfirmDelete("map");
            setError("");
            setFormError("");
          }}
        />
      )}
    </div>
  );
}
