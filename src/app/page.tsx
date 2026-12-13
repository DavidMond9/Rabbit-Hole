"use client";

import Link from "next/link";
import { useRouter } from "next/navigation";
import { useEffect, useState } from "react";
import { ArrowRight, ArrowUpRight, Search, Plus, GitBranch, Globe2, Compass, Sparkles, ArrowDown, LockKeyhole, MousePointer2, Share2 } from "lucide-react";
import { api, categories, colors, Logo, Modal, Notice, Spinner } from "@/components/shared";
import type { MapSummary, TopicCategory, TopicMap } from "@/lib/types";

const categoryLabels: Record<string, string[]> = {
  Science: ["The big question", "A new perspective", "Hidden patterns", "What comes next?"],
  Nature: ["Living systems", "Under the surface", "Everything connects", "The wild unknown"],
  Technology: ["An idea takes shape", "How it works", "Unexpected uses", "Possible futures"],
  Culture: ["A shared story", "Where it began", "Art & expression", "Across the world"],
  History: ["A moment in time", "Before the turning point", "The ripple effect", "What remains"],
  Ideas: ["What if?", "A different lens", "The bigger picture", "Another possibility"],
};

function MapPreview({ map, index }: { map: MapSummary; index: number }) {
  const labels = categoryLabels[map.category] || categoryLabels.Ideas;
  return <div className={`map-preview variant-${index % 3}`} style={{ background: colors[map.category] }} aria-hidden="true">
    <svg viewBox="0 0 370 198" preserveAspectRatio="xMidYMid slice"><path d="M185 93 C130 93 140 43 82 43 M185 93 C240 93 230 44 294 44 M185 93 C120 93 145 157 69 157 M185 93 C260 93 222 158 295 158" fill="none" stroke="currentColor" strokeWidth="1.4" /><circle cx="185" cy="93" r="29" fill="var(--paper)" stroke="currentColor" strokeWidth="1" /><circle cx="185" cy="93" r="18" fill="none" stroke="currentColor" strokeDasharray="2 4" opacity=".3" /><circle cx="185" cy="93" r="6" fill="currentColor" /><circle cx="83" cy="43" r="3" fill="currentColor" /><circle cx="294" cy="44" r="3" fill="currentColor" /><circle cx="69" cy="157" r="3" fill="currentColor" /><circle cx="295" cy="158" r="3" fill="currentColor" /></svg>
    <span className="preview-label label-a">{labels[0]}</span><span className="preview-label label-b">{labels[1]}</span><span className="preview-label label-c">{labels[2]}</span><span className="preview-label label-d">{labels[3]}</span>
    <span className="preview-open"><ArrowUpRight size={18} /></span>
  </div>;
}

function HeroMap() {
  return <div className="hero-map" aria-label="A sample map connecting curiosity, the ocean, space, and unexpected discoveries">
    <div className="hero-map-grid" />
    <svg className="hero-paths" viewBox="0 0 540 340" fill="none"><path d="M265 174C155 174 184 73 82 73M265 174C365 174 334 58 430 58M265 174C165 174 180 276 88 276M265 174C352 174 333 274 453 274M265 174C344 174 351 167 458 167" stroke="#9ca697" strokeWidth="1.3" /><circle cx="82" cy="73" r="4" fill="#7c9477"/><circle cx="430" cy="58" r="4" fill="#c98969"/><circle cx="88" cy="276" r="4" fill="#c98969"/><circle cx="453" cy="274" r="4" fill="#7c9477"/></svg>
    <div className="hero-topic center-topic"><span className="tiny-eyebrow">IT STARTS WITH</span><span>A little curiosity</span><span className="topic-small"><GitBranch size={12}/> Endless possibilities</span></div>
    <div className="hero-topic ocean-topic"><span>🌊</span> The deep ocean</div>
    <div className="hero-topic space-topic"><span>✺</span> Life beyond Earth</div>
    <div className="hero-topic fungi-topic"><span>🍄</span> The wood wide web</div>
    <div className="hero-topic time-topic"><span>◷</span> What is time?</div>
    <div className="hero-topic right-topic">Wait, how are these connected?</div>
    <span className="map-cursor"><MousePointer2 size={17} fill="currentColor"/><span>You, following a thought</span></span>
    <span className="map-footnote">ONE THOUGHT CAN TAKE YOU ANYWHERE</span>
  </div>;
}

export default function Home() {
  const router = useRouter();
  const [scope, setScope] = useState<"discover" | "mine">("discover");
  const [category, setCategory] = useState("All topics");
  const [search, setSearch] = useState("");
  const [maps, setMaps] = useState<MapSummary[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
  const [create, setCreate] = useState(false);
  const [about, setAbout] = useState(false);
  const [title, setTitle] = useState("");
  const [description, setDescription] = useState("");
  const [newCategory, setNewCategory] = useState<TopicCategory>("Ideas");
  const [saving, setSaving] = useState(false);
  const [createError, setCreateError] = useState("");

  useEffect(() => {
    const controller = new AbortController();
    const timeout = setTimeout(async () => {
      setLoading(true); setError("");
      const params = new URLSearchParams({ scope });
      if (category !== "All topics") params.set("category", category);
      if (search.trim()) params.set("q", search.trim());
      try { const data = await api<{ maps: MapSummary[] }>(`/api/maps?${params}`, { signal: controller.signal }); setMaps(data.maps); }
      catch (e) { if (!controller.signal.aborted) setError(e instanceof Error ? e.message : "Unable to load maps."); }
      finally { if (!controller.signal.aborted) setLoading(false); }
    }, search ? 250 : 0);
    return () => { clearTimeout(timeout); controller.abort(); };
  }, [scope, category, search]);

  async function createMap(event: React.FormEvent) {
    event.preventDefault(); setSaving(true); setCreateError("");
    try { const data = await api<{ map: TopicMap }>("/api/maps", { method: "POST", body: JSON.stringify({ title: title.trim(), description: description.trim(), category: newCategory }) }); router.push(`/map/${data.map.id}`); }
    catch (e) { setCreateError(e instanceof Error ? e.message : "Unable to create map."); setSaving(false); }
  }

  function changeScope(next: "discover" | "mine") { setScope(next); setCategory("All topics"); setSearch(""); }

  return <>
    <header className="site-header"><div className="header-inner"><Logo/><nav aria-label="Main navigation"><button className={scope === "discover" ? "nav-link active" : "nav-link"} onClick={() => changeScope("discover")}>Discover</button><button className={scope === "mine" ? "nav-link active" : "nav-link"} onClick={() => changeScope("mine")}>My maps</button><button className="nav-link how-link" onClick={() => setAbout(true)}>How it works <ArrowUpRight size={13}/></button></nav><button className="button dark header-create" onClick={() => setCreate(true)}><Plus size={16}/> New rabbit hole</button></div></header>
    <main className="home-main">
      {scope === "discover" ? <section className="hero"><div className="hero-copy"><div className="eyebrow"><span className="little-star">✳</span> FOR THE ENDLESSLY CURIOUS</div><h1>Follow your curiosity.<br/><em>See where it leads.</em></h1><p>The best discoveries start with a simple question.<br className="desktop-break"/> Explore connected ideas, map your own rabbit holes,<br className="desktop-break"/> and find something you didn’t know you were looking for.</p><div className="hero-actions"><button className="button orange" onClick={() => setCreate(true)}>Start a rabbit hole <ArrowRight size={17}/></button><a href="#explore" className="text-button">Take a look around <ArrowDown size={15}/></a></div><div className="hero-caption"><span className="small-orbit">↗</span> No destination required. Just curiosity.</div></div><HeroMap/></section> : <section className="workspace-intro"><div className="eyebrow">YOUR CORNER OF THE INTERNET</div><h1>A place for your<br/><em>unfinished questions.</em></h1><p>Your maps are saved to this browser’s private workspace. Keep using this browser to return to them; account sync is coming later.</p></section>}
      <section className="explore-section" id="explore"><div className="section-heading"><div><div className="eyebrow section-kicker">{scope === "mine" ? "KEEP THE THREAD GOING" : "A FEW PLACES TO GET LOST"}</div><h2>{scope === "mine" ? "Your rabbit holes" : "Find your next rabbit hole"}<span className="hand-star">✳</span></h2></div><label className="search-box"><Search size={17}/><input aria-label="Search maps" placeholder="Find a topic, follow a thought…" value={search} onChange={event => setSearch(event.target.value)}/><kbd>↵</kbd></label></div>
      <div className="filter-row" aria-label="Filter by category">{["All topics", ...categories].map(item => <button key={item} className={`filter-chip ${category === item ? "selected" : ""}`} onClick={() => setCategory(item)} aria-pressed={category === item}>{item === "All topics" && <Compass size={14}/>} {item}</button>)}<span className="result-count">{loading ? "Finding connections…" : `${maps.length} ${maps.length === 1 ? "map" : "maps"} to explore`}</span></div>
      {error && <Notice message={error}/>}
      <div className="map-grid">{loading ? [0,1,2].map(i => <div key={i} className="map-card skeleton-card"><div className="skeleton-image"/><div className="skeleton-line"/><div className="skeleton-line short"/></div>) : maps.map((map, index) => <Link href={`/map/${map.id}`} className="map-card" key={map.id}><MapPreview map={map} index={index}/><div className="card-body"><div className="card-category"><span style={{ background: colors[map.category] }}/>{map.category}{!map.isPublic && <LockKeyhole size={12}/>}</div><h3>{map.title}</h3><p>{map.description || "One question, a world of connections. Follow this thought and see where it goes."}</p><div className="card-footer"><span className="author"><span className="author-avatar">{map.author.slice(0,1).toUpperCase()}</span>{map.isOwner ? "You" : map.author}</span><span><GitBranch size={13}/>{map.nodeCount} ideas</span></div></div></Link>)}</div>
      {!loading && !error && maps.length === 0 && <div className="empty-state"><Compass size={35}/><h3>{scope === "mine" ? "Your next discovery starts here." : "A little further off the beaten path."}</h3><p>{scope === "mine" ? "Start with a question. Add a connection. See what grows." : "No maps match these filters. Try another topic, or make the first one."}</p><button className="button dark" onClick={() => setCreate(true)}><Plus size={16}/> Create a map</button></div>}
      </section>
      <section className="bottom-callout"><div className="callout-icon"><GitBranch size={27}/></div><div><h3>Some ideas are too interesting to keep to yourself.</h3><p>Make a map. Leave a trail. Give someone else a place to start.</p></div><button className="text-button" onClick={() => setCreate(true)}>Make something curious <ArrowRight size={18}/></button></section>
    </main><footer className="site-footer"><Logo/><span>A little curiosity goes a long way.</span><button onClick={() => setAbout(true)}>Built for wandering <ArrowUpRight size={12}/></button></footer>
    {create && <Modal title="Where will your curiosity take you?" onClose={() => { if (!saving) setCreate(false); }}><p className="modal-description">Start with a topic or a question. You can connect the dots as you go.</p><form onSubmit={createMap}><label className="field-label">Your starting point<input autoFocus required maxLength={120} placeholder="Why do we dream?" value={title} onChange={event => setTitle(event.target.value)}/></label><label className="field-label">A little context <span>optional</span><textarea maxLength={1000} rows={3} placeholder="What makes this worth exploring?" value={description} onChange={event => setDescription(event.target.value)}/></label><label className="field-label">Topic<select value={newCategory} onChange={event => setNewCategory(event.target.value as TopicCategory)}>{categories.map(item => <option key={item}>{item}</option>)}</select></label><p className="privacy-note"><LockKeyhole size={14}/> Private until you choose to publish. Saved to this browser’s workspace.</p>{createError && <Notice message={createError}/>}<button disabled={saving || !title.trim()} className="button orange full-width">{saving ? <Spinner/> : <Plus size={17}/>} {saving ? "Making room for an idea…" : "Create your rabbit hole"}</button></form></Modal>}
    {about && <Modal title="One thought leads to another." onClose={() => setAbout(false)}><div className="how-step"><Compass/><div><h3>Start anywhere</h3><p>Pick a topic that interests you, or explore a public map.</p></div></div><div className="how-step"><GitBranch/><div><h3>Follow the connections</h3><p>Add branches, your own notes, and sources. Search Wikipedia for a new direction.</p></div></div><div className="how-step"><Share2/><div><h3>Pass the curiosity on</h3><p>Publish a map and share its link. Remix someone else’s map to make it your own.</p></div></div><Notice kind="info" message="This first version uses a browser-owned workspace. Clearing browser cookies removes access to your private maps. Share links work for others once this app is deployed."/></Modal>}
  </>;
}
