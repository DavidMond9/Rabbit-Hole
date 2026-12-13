"use client";

import Link from "next/link";
import { useParams, useRouter } from "next/navigation";
import { useEffect, useRef, useState } from "react";
import { ArrowLeft, ArrowUpRight, Check, ChevronRight, Compass, Copy, ExternalLink, GitBranch, Globe2, LockKeyhole, Maximize, Minus, MousePointer2, Pencil, Plus, Search, Share2, Trash2, X } from "lucide-react";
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
  const [panning, setPanning] = useState(false);
  const [nodeModal, setNodeModal] = useState<"add" | "edit" | null>(null);
  const [form, setForm] = useState<NodeForm>(blankForm);
  const [formError, setFormError] = useState("");
  const [suggestions, setSuggestions] = useState<TopicSuggestion[]>([]);
  const [suggestionQuery, setSuggestionQuery] = useState("");
  const [searching, setSearching] = useState(false);
  const [suggestionError, setSuggestionError] = useState("");
  const [searched, setSearched] = useState(false);
  const [share, setShare] = useState(false);
  const [confirmDelete, setConfirmDelete] = useState<"branch" | "map" | null>(null);
  const [editMap, setEditMap] = useState(false);
  const [mapTitle, setMapTitle] = useState("");
  const [mapDescription, setMapDescription] = useState("");
  const canvas = useRef<HTMLDivElement>(null);
  const panStart = useRef<{ x: number; y: number; ox: number; oy: number } | null>(null);
  const selected = map?.nodes.find(node => node.id === selectedId) || map?.nodes[0];
  const rootNode = map?.nodes.find(node => !node.parentId);
  const rootX = rootNode?.x || 0;
  const rootY = rootNode?.y || 0;

  useEffect(() => {
    let alive = true;
    setError(""); setMap(null);
    api<{ map: TopicMap }>(`/api/maps/${id}`).then(data => {
      if (!alive) return;
      setMap(data.map); setSelectedId(data.map.nodes.find(node => !node.parentId)?.id || null);
    }).catch(e => { if (alive) setError(e instanceof Error ? e.message : "Unable to load map."); });
    return () => { alive = false; };
  }, [id]);

  useEffect(() => {
    setSuggestions([]); setSearched(false); setSuggestionError("");
    setSuggestionQuery(selected?.title || "");
  }, [selected?.id, selected?.title]);

  useEffect(() => { if (message) { const timeout = setTimeout(() => setMessage(""), 4500); return () => clearTimeout(timeout); } }, [message]);

  async function mutate(url: string, method: string, body?: unknown) {
    setBusy(true); setError("");
    try { const data = await api<{ map: TopicMap }>(url, { method, body: body === undefined ? undefined : JSON.stringify(body) }); setMap(data.map); return data.map; }
    catch (e) { setError(e instanceof Error ? e.message : "Unable to save your changes."); return null; }
    finally { setBusy(false); }
  }

  async function remix() {
    setBusy(true); setError("");
    try { const data = await api<{ map: TopicMap }>(`/api/maps/${id}/remix`, { method: "POST" }); router.push(`/map/${data.map.id}`); }
    catch (e) { setError(e instanceof Error ? e.message : "Unable to remix map."); setBusy(false); }
  }

  function openNodeModal(mode: "add" | "edit") {
    if (!selected) return;
    setForm(mode === "edit" ? { title: selected.title, description: selected.description, sourceUrl: selected.sourceUrl || "" } : blankForm);
    setFormError(""); setNodeModal(mode);
  }

  async function saveNode(event: React.FormEvent) {
    event.preventDefault(); if (!map || !selected) return;
    setBusy(true); setFormError("");
    const siblings = map.nodes.filter(node => node.parentId === selected.id);
    const isAdd = nodeModal === "add";
    const body = isAdd ? { ...form, sourceUrl: form.sourceUrl || null, parentId: selected.id, x: selected.x + 310, y: selected.y + siblings.length * 150 - 60 } : { ...form, sourceUrl: form.sourceUrl || null };
    try {
      const data = await api<{ map: TopicMap }>(`/api/maps/${id}/nodes${isAdd ? "" : `/${selected.id}`}`, { method: isAdd ? "POST" : "PATCH", body: JSON.stringify(body) });
      setMap(data.map); setNodeModal(null);
      if (isAdd) { const added = data.map.nodes.find(node => !map.nodes.some(old => old.id === node.id)); if (added) selectNode(added); }
      setMessage(isAdd ? "A new connection, saved." : "Your idea has been updated.");
    } catch (e) { setFormError(e instanceof Error ? e.message : "Unable to save this idea."); }
    finally { setBusy(false); }
  }

  function selectNode(node: MapNode) { setSelectedId(node.id); }

  async function findSuggestions(event?: React.FormEvent) {
    event?.preventDefault(); if (!suggestionQuery.trim()) return;
    setSearching(true); setSuggestionError(""); setSearched(false);
    try { const data = await api<{ suggestions: TopicSuggestion[] }>(`/api/suggestions?q=${encodeURIComponent(suggestionQuery)}`); setSuggestions(data.suggestions); setSearched(true); }
    catch (e) { setSuggestionError(e instanceof Error ? e.message : "Wikipedia search is unavailable. You can still add an idea manually."); }
    finally { setSearching(false); }
  }

  function useSuggestion(suggestion: TopicSuggestion) { setForm(suggestion); setFormError(""); setNodeModal("add"); }

  async function copyLink() {
    try { await navigator.clipboard.writeText(window.location.href); setMessage("Map link copied."); }
    catch { setMessage("Select the link below to copy it manually."); }
  }

  async function deleteItem() {
    if (!map || !selected) return;
    setBusy(true); setFormError("");
    try {
      if (confirmDelete === "map") { await api(`/api/maps/${id}`, { method: "DELETE" }); router.push("/"); }
      else { const data = await api<{ map: TopicMap }>(`/api/maps/${id}/nodes/${selected.id}`, { method: "DELETE" }); setMap(data.map); setSelectedId(rootNode?.id || null); setConfirmDelete(null); setMessage("Branch removed."); }
    } catch (e) { setFormError(e instanceof Error ? e.message : "Unable to delete."); }
    finally { setBusy(false); }
  }

  function fitMap() {
    if (!map || !canvas.current) return;
    const xs = map.nodes.map(n => n.x - rootX), ys = map.nodes.map(n => n.y - rootY);
    const minX = Math.min(...xs) - 125, maxX = Math.max(...xs) + 125;
    const minY = Math.min(...ys) - 50, maxY = Math.max(...ys) + 50;
    const rect = canvas.current.getBoundingClientRect();
    const nextZoom = Math.max(.25, Math.min(1, (rect.width - 100) / (maxX - minX), (rect.height - 130) / (maxY - minY)));
    setZoom(nextZoom); setOffset({ x: -(minX + maxX) / 2 * nextZoom, y: -(minY + maxY) / 2 * nextZoom });
  }

  if (!map) return <><header className="site-header"><div className="header-inner"><Logo/><Link href="/" className="text-button"><ArrowLeft size={16}/> Back to discover</Link></div></header><div className="map-loading">{error ? <><Compass size={40}/><h1>This trail isn’t available.</h1><Notice message={error}/><Link href="/" className="button dark">Explore other maps</Link></> : <><Spinner/><p>Finding the connections…</p></>}</div></>;

  return <div className="map-app">
    <header className="map-header"><div className="map-header-left"><Logo compact/><span className="header-separator"/><Link href="/" className="back-link"><ArrowLeft size={15}/> Discover</Link><ChevronRight size={13} className="muted"/><span className="map-header-title">{map.title}</span><span className="visibility-label">{map.isPublic ? <><Globe2 size={12}/> Public</> : <><LockKeyhole size={12}/> Private</>}</span></div><div className="map-header-actions">{map.isOwner ? <button className="button subtle small" disabled={busy} onClick={() => setShare(true)}><Share2 size={15}/><span>Share map</span></button> : <button className="button orange small" disabled={busy} onClick={remix}>{busy ? <Spinner/> : <GitBranch size={15}/>}<span>Remix this map</span></button>}<Link className="avatar-button" href="/" aria-label="Back to your workspace">{map.isOwner ? "Y" : map.author.slice(0,1)}</Link></div></header>
    <div className="map-body"><section className="map-workspace" aria-label="Interactive topic map"><div className="map-heading-overlay"><span className="eyebrow">{map.category} <span> / </span> {map.nodes.length} CONNECTED IDEAS</span><div className="map-heading-title"><h1>{map.title}</h1>{map.isOwner && <button className="icon-button" aria-label="Edit map details" onClick={() => { setMapTitle(map.title); setMapDescription(map.description); setFormError(""); setEditMap(true); }}><Pencil size={15}/></button>}</div><p>{map.description}</p></div>
    <div ref={canvas} className={`graph-canvas ${panning ? "panning" : ""}`} aria-label="Drag the background to move the map. Use zoom buttons to zoom." onPointerDown={event => { if ((event.target as HTMLElement).closest("button, a")) return; panStart.current = { x: event.clientX, y: event.clientY, ox: offset.x, oy: offset.y }; event.currentTarget.setPointerCapture(event.pointerId); setPanning(true); }} onPointerMove={event => { if (!panStart.current) return; setOffset({ x: panStart.current.ox + event.clientX - panStart.current.x, y: panStart.current.oy + event.clientY - panStart.current.y }); }} onPointerUp={() => { panStart.current = null; setPanning(false); }} onPointerCancel={() => { panStart.current = null; setPanning(false); }}>
      <div className="graph-world" style={{ transform: `translate(${offset.x}px, ${offset.y}px) scale(${zoom})` }}>
        <svg className="graph-edges" overflow="visible" aria-hidden="true">{map.nodes.filter(node => node.parentId).map(node => { const parent = map.nodes.find(n => n.id === node.parentId); if (!parent) return null; const x1 = parent.x - rootX, y1 = parent.y - rootY, x2 = node.x - rootX, y2 = node.y - rootY; const middle = (x1 + x2) / 2; return <path key={node.id} d={`M${x1},${y1} C${middle},${y1} ${middle},${y2} ${x2},${y2}`} className={selected?.id === node.id || selected?.id === parent.id ? "edge active-edge" : "edge"}/>; })}</svg>
        {map.nodes.map(node => <button key={node.id} className={`graph-node ${!node.parentId ? "root-node" : ""} ${selected?.id === node.id ? "selected-node" : ""}`} style={{ left: node.x - rootX, top: node.y - rootY, "--node-color": colors[map.category] } as React.CSSProperties} onClick={() => selectNode(node)} aria-pressed={selected?.id === node.id}><span className="node-type">{!node.parentId ? <><Compass size={12}/> THE STARTING POINT</> : <><span className="node-dot"/> A CONNECTED IDEA</>}</span><span className="node-title">{node.title}</span><span className="node-bottom">{node.sourceUrl ? "Source attached" : "Follow this thought"}<ArrowUpRight size={13}/></span></button>)}
      </div>
    </div>
    <div className="canvas-bottom"><div className="canvas-hint"><MousePointer2 size={14}/><span>Drag to wander · Select an idea to explore</span></div><div className="canvas-controls"><button className="icon-button" aria-label="Zoom out" onClick={() => setZoom(z => Math.max(.25, z - .15))}><Minus size={17}/></button><span>{Math.round(zoom*100)}%</span><button className="icon-button" aria-label="Zoom in" onClick={() => setZoom(z => Math.min(1.8, z + .15))}><Plus size={17}/></button><span className="control-divider"/><button className="icon-button" aria-label="Fit all ideas on screen" onClick={fitMap}><Maximize size={16}/></button></div></div>
    </section>
    <aside className="node-sidebar" aria-label="Selected idea details">{selected && <><div className="sidebar-topline"><span className="eyebrow">FOLLOW THE THREAD</span><span className="sidebar-icon"><GitBranch size={16}/></span></div><span className="category-tag" style={{ background: colors[map.category] }}>{map.category}</span><h2>{selected.title}</h2><p className="node-description">{selected.description || "Every idea is a starting point. Add a note, find a source, or follow a connection to see where this one leads."}</p>
      {selected.sourceUrl && <a className="source-link" href={selected.sourceUrl} target="_blank" rel="noreferrer"><span className="source-icon"><Globe2 size={17}/></span><span><small>GO TO THE SOURCE</small><strong>{(() => { try { return new URL(selected.sourceUrl!).hostname.replace(/^www\./, ""); } catch { return "Read the source"; } })()}</strong></span><ExternalLink size={14}/></a>}
      {map.isOwner ? <div className="node-actions"><button className="button orange full-width" disabled={busy} onClick={() => openNodeModal("add")}><Plus size={16}/> Add a connection</button><button className="button subtle full-width" disabled={busy} onClick={() => openNodeModal("edit")}><Pencil size={14}/> Edit this idea</button></div> : <div className="readonly-callout"><GitBranch size={19}/><p>Take this thought in your own direction.</p><button className="button dark full-width" disabled={busy} onClick={remix}>Remix to make it yours <ArrowUpRight size={15}/></button></div>}
      <div className="sidebar-divider"/><div className="suggestion-heading"><h3>Where next?</h3><span>Powered by Wikipedia</span></div><p className="sidebar-help">Find a new angle. Pick a source. Keep exploring.</p><form className="suggestion-search" onSubmit={findSuggestions}><input aria-label="Search Wikipedia for related ideas" value={suggestionQuery} onChange={event => setSuggestionQuery(event.target.value)} maxLength={160}/><button className="icon-button" disabled={searching || !suggestionQuery.trim()} aria-label="Search Wikipedia">{searching ? <Spinner/> : <Search size={17}/>}</button></form>
      {suggestionError && <Notice message={suggestionError}/>}
      {searched && suggestions.length === 0 && <p className="sidebar-help">No results this time. Try a broader topic or add your own connection.</p>}
      <div className="suggestions">{suggestions.map((suggestion, index) => <div className="suggestion" key={`${suggestion.title}-${index}`}><div><strong>{suggestion.title}</strong><p>{suggestion.description}</p></div>{map.isOwner ? <button className="icon-button" title={`Connect ${suggestion.title}`} aria-label={`Connect ${suggestion.title}`} onClick={() => useSuggestion(suggestion)}><Plus size={17}/></button> : <a className="icon-button" href={suggestion.sourceUrl} target="_blank" rel="noreferrer" aria-label={`Read about ${suggestion.title}`}><ArrowUpRight size={17}/></a>}</div>)}</div>
      {!searched && !searching && !suggestionError && <div className="search-prompt"><Compass size={23}/><p>There’s always another connection.<br/>Search to find yours.</p></div>}
      {map.isOwner && selected.parentId && <button className="delete-branch" disabled={busy} onClick={() => { setConfirmDelete("branch"); setFormError(""); }}><Trash2 size={13}/> Remove this branch</button>}
      <div className="sidebar-bottom"><span className="author-avatar">{map.author.slice(0,1)}</span><span>Mapped by <strong>{map.isOwner ? "you" : map.author}</strong>{map.remixOf && <> · <Link href={`/map/${map.remixOf}`}>View original</Link></>}</span></div>
    </>}</aside></div>
    {error && <div className="floating-error"><Notice message={error}/><button className="icon-button" onClick={() => setError("")} aria-label="Dismiss error"><X size={16}/></button></div>}{message && <div className="toast" role="status"><Check size={16}/>{message}</div>}
    {nodeModal && <Modal title={nodeModal === "add" ? "One thought leads to…" : "Give this idea a little more shape."} onClose={() => { if (!busy) setNodeModal(null); }}><p className="modal-description">{nodeModal === "add" ? `Add a connection to “${selected?.title}”.` : "Add context and a source so others can follow your thinking."}</p><form onSubmit={saveNode}><label className="field-label">Idea<input autoFocus required maxLength={120} value={form.title} placeholder="What’s the connection?" onChange={event => setForm({ ...form, title: event.target.value })}/></label><label className="field-label">Notes <span>optional</span><textarea rows={4} maxLength={2000} value={form.description} placeholder="What makes this interesting?" onChange={event => setForm({ ...form, description: event.target.value })}/></label><label className="field-label">Source link <span>optional</span><input type="url" maxLength={2048} placeholder="https://…" value={form.sourceUrl} onChange={event => setForm({ ...form, sourceUrl: event.target.value })}/></label>{formError && <Notice message={formError}/>}<button className="button orange full-width" disabled={busy || !form.title.trim()}>{busy ? <Spinner/> : <GitBranch size={16}/>} {nodeModal === "add" ? "Connect this idea" : "Save changes"}</button></form></Modal>}
    {share && <Modal title="Good ideas deserve to travel." onClose={() => setShare(false)}><p className="modal-description">Publish your map to let anyone explore it and make their own remix.</p><div className="publish-setting"><div><strong>{map.isPublic ? "Your map is public" : "Your map is private"}</strong><p>{map.isPublic ? "Visible in Discover and accessible by link." : "Only this browser’s workspace can access it."}</p></div><button className={`toggle ${map.isPublic ? "on" : ""}`} role="switch" aria-label="Publish map" aria-checked={map.isPublic} disabled={busy} onClick={() => mutate(`/api/maps/${id}`, "PATCH", { isPublic: !map.isPublic })}><span/></button></div>{map.isPublic && <div className="share-link"><input readOnly aria-label="Map share link" value={typeof window !== "undefined" ? window.location.href : ""} onFocus={event => event.target.select()}/><button className="icon-button" aria-label="Copy share link" onClick={copyLink}><Copy size={17}/></button></div>}<Notice kind="info" message="Running locally? Other people can open this link after the app is deployed to a public URL. Private-map ownership stays with this browser; don’t clear its cookies."/></Modal>}
    {confirmDelete && <Modal title={confirmDelete === "branch" ? "Remove this branch?" : "Delete this rabbit hole?"} onClose={() => { if (!busy) setConfirmDelete(null); }}><p className="modal-description">{confirmDelete === "branch" ? "This idea and all connections beneath it will be removed. This cannot be undone." : "The map and all its ideas will be permanently removed. This cannot be undone."}</p>{formError && <Notice message={formError}/>}<div className="modal-actions"><button className="button subtle" onClick={() => setConfirmDelete(null)}>Keep exploring</button><button className="button danger" disabled={busy} onClick={deleteItem}>{busy ? <Spinner/> : <Trash2 size={16}/>} Delete {confirmDelete}</button></div></Modal>}
    {editMap && <Modal title="The bigger picture." onClose={() => { if (!busy) setEditMap(false); }}><form onSubmit={async event => { event.preventDefault(); const result = await mutate(`/api/maps/${id}`, "PATCH", { title: mapTitle.trim(), description: mapDescription }); if (result) setEditMap(false); }}><label className="field-label">Map title<input required maxLength={120} value={mapTitle} onChange={event => setMapTitle(event.target.value)}/></label><label className="field-label">Description<textarea rows={4} maxLength={1000} value={mapDescription} onChange={event => setMapDescription(event.target.value)}/></label><button className="button orange full-width" disabled={busy || !mapTitle.trim()}>{busy ? <Spinner/> : <Check size={16}/>} Save map details</button><button type="button" className="delete-branch" onClick={() => { setEditMap(false); setConfirmDelete("map"); setFormError(""); }}><Trash2 size={13}/> Delete this map</button></form></Modal>}
  </div>;
}
