"use client";

import { ImportMap } from "@/features/import/ImportMap";
import { SearchBox } from "@/features/library/SearchBox";
import { useMaps } from "@/features/library/useMaps";
import { useFilters } from "@/features/library/useFilters";
import { ExploreIntro } from "@/features/library/ExploreIntro";
import { Results } from "@/features/library/Results";
import { CreateMap } from "@/features/library/CreateMap";
import { useState } from "react";
import { ArrowRight, ArrowUpRight, Plus, GitBranch, Compass, Share2 } from "lucide-react";
import { categories, Logo, Modal, Notice } from "@/components/shared";

export default function Home() {
  const { scope, category, search, setSearch, setCategory, changeScope } = useFilters();
  const results = useMaps({ scope, category, search });
  const { maps, loading, hasMore } = results;
  const [create, setCreate] = useState(false);
  const [about, setAbout] = useState(false);

  return (
    <>
      <header className="site-header">
        <div className="header-inner">
          <Logo />
          <nav aria-label="Main navigation">
            <button
              className={scope === "discover" ? "nav-link active" : "nav-link"}
              onClick={() => changeScope("discover")}
            >
              Discover
            </button>
            <button
              className={scope === "mine" ? "nav-link active" : "nav-link"}
              onClick={() => changeScope("mine")}
            >
              My maps
            </button>
            <button className="nav-link how-link" onClick={() => setAbout(true)}>
              How it works <ArrowUpRight size={13} />
            </button>
          </nav>
          <button className="button dark header-create" onClick={() => setCreate(true)}>
            <Plus size={16} /> New rabbit hole
          </button>
        </div>
      </header>
      <main className="home-main">
        {scope === "discover" ? (
          <ExploreIntro maps={maps} onCreate={() => setCreate(true)} />
        ) : (
          <section className="workspace-intro">
            <div className="eyebrow">YOUR CORNER OF THE INTERNET</div>
            <h1>
              A place for your
              <br />
              <em>unfinished questions.</em>
            </h1>
            <p>
              Your maps are saved on the server. This browser’s cookie gives you access. Clearing cookies
              can lock you out. Export a JSON backup before switching browsers.
            </p>
            <ImportMap />
          </section>
        )}
        <section className="explore-section" id="explore">
          <div className="section-heading">
            <div>
              <div className="eyebrow section-kicker">
                {scope === "mine" ? "KEEP THE THREAD GOING" : "A FEW PLACES TO GET LOST"}
              </div>
              <h2>
                {scope === "mine" ? "Your rabbit holes" : "Find your next rabbit hole"}
                <span className="hand-star">✳</span>
              </h2>
            </div>
            <SearchBox value={search} onChange={setSearch} />
          </div>
          <div className="filter-row" aria-label="Filter by category">
            {["All topics", ...categories].map((item) => (
              <button
                key={item}
                className={`filter-chip ${category === item ? "selected" : ""}`}
                onClick={() => setCategory(item)}
                aria-pressed={category === item}
              >
                {item === "All topics" && <Compass size={14} />} {item}
              </button>
            ))}
            <span className="result-count" role="status" aria-live="polite">
              {loading
                ? "Finding connections…"
                : `${maps.length} ${maps.length === 1 ? "map" : "maps"} ${hasMore ? "shown" : "to explore"}`}
            </span>
          </div>
          <Results
            results={results}
            scope={scope}
            filtered={Boolean(search.trim()) || category !== "All topics"}
            clear={() => changeScope(scope)}
            create={() => setCreate(true)}
          />
        </section>
        <section className="bottom-callout">
          <div className="callout-icon">
            <GitBranch size={27} />
          </div>
          <div>
            <h3>Some ideas are too interesting to keep to yourself.</h3>
            <p>Make a map. Leave a trail. Give someone else a place to start.</p>
          </div>
          <button className="text-button" onClick={() => setCreate(true)}>
            Make something curious <ArrowRight size={18} />
          </button>
        </section>
      </main>
      <footer className="site-footer">
        <Logo />
        <span>A little curiosity goes a long way.</span>
        <button onClick={() => setAbout(true)}>
          Built for wandering <ArrowUpRight size={12} />
        </button>
      </footer>
      {create && (
        <CreateMap
          initialTitle={search.trim().slice(0, 120)}
          initialCategory={category}
          onClose={() => setCreate(false)}
        />
      )}
      {about && (
        <Modal title="One thought leads to another." onClose={() => setAbout(false)}>
          <div className="how-step">
            <Compass />
            <div>
              <h3>Start anywhere</h3>
              <p>Pick a topic that interests you, or explore a public map.</p>
            </div>
          </div>
          <div className="how-step">
            <GitBranch />
            <div>
              <h3>Follow the connections</h3>
              <p>Add branches, your own notes, and sources. Search Wikipedia for a new direction.</p>
            </div>
          </div>
          <div className="how-step">
            <Share2 />
            <div>
              <h3>Pass the curiosity on</h3>
              <p>Publish a map and share its link. Remix someone else’s map to make it your own.</p>
            </div>
          </div>
          <Notice
            kind="info"
            message="This first version uses a browser-owned workspace. Clearing browser cookies removes access to your private maps. Share links work for others once this app is deployed."
          />
        </Modal>
      )}
    </>
  );
}
