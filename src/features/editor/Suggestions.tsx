import { useEffect, useRef, useState } from "react";
import { ArrowUpRight, Compass, Plus, Search } from "lucide-react";
import { api, Notice, Spinner } from "@/components/shared";
import type { TopicSuggestion } from "@/lib/types";

interface Props {
  topic: string;
  editable: boolean;
  busy: boolean;
  onConnect: (item: TopicSuggestion) => void;
}

export function Suggestions({ topic, editable, busy, onConnect }: Props) {
  const [query, setQuery] = useState(topic);
  const [results, setResults] = useState<TopicSuggestion[] | null>(null);
  const [error, setError] = useState("");
  const [loading, setLoading] = useState(false);
  const request = useRef<AbortController | null>(null);
  useEffect(() => () => request.current?.abort(), []);

  async function search(event: React.FormEvent) {
    event.preventDefault();
    if (query.trim().length < 2) return;
    request.current?.abort();
    const controller = new AbortController();
    request.current = controller;
    setLoading(true);
    setResults(null);
    setError("");
    try {
      const endpoint = "/api/suggestions?q=" + encodeURIComponent(query.trim());
      const data = await api<{ suggestions: TopicSuggestion[] }>(endpoint, {
        signal: controller.signal,
      });
      if (!controller.signal.aborted) setResults(data.suggestions);
    } catch (e) {
      if (!controller.signal.aborted)
        setError(e instanceof Error ? e.message : "Wikipedia search is unavailable.");
    } finally {
      if (!controller.signal.aborted) setLoading(false);
    }
  }

  return (
    <>
      <div className="sidebar-divider" />
      <div className="suggestion-heading">
        <h3>Where next?</h3>
        <span>Powered by Wikipedia</span>
      </div>
      <p className="sidebar-help">Find a new angle. Pick a source. Keep exploring.</p>
      <form className="suggestion-search" onSubmit={search}>
        <input
          aria-label="Search Wikipedia for related ideas"
          value={query}
          maxLength={120}
          onChange={(event) => {
            request.current?.abort();
            setLoading(false);
            setResults(null);
            setError("");
            setQuery(event.target.value);
          }}
        />
        <button
          className="icon-button"
          disabled={loading || query.trim().length < 2}
          aria-label="Search Wikipedia"
        >
          {loading ? <Spinner /> : <Search size={17} />}
        </button>
      </form>
      {error && <Notice message={error} />}
      <div className="suggestions" aria-live="polite" aria-busy={loading}>
        {results?.length === 0 && <p className="sidebar-help">No results. Try a broader topic.</p>}
        {results?.map((item) => (
          <div className="suggestion" key={item.sourceUrl}>
            <div>
              <strong>{item.title}</strong>
              <p>{item.description}</p>
            </div>
            {editable ? (
              <button
                className="icon-button"
                disabled={busy}
                aria-label={"Connect " + item.title}
                onClick={() => onConnect(item)}
              >
                <Plus size={17} />
              </button>
            ) : (
              <a
                className="icon-button"
                href={item.sourceUrl}
                target="_blank"
                rel="noreferrer"
                aria-label={"Read about " + item.title}
              >
                <ArrowUpRight size={17} />
              </a>
            )}
          </div>
        ))}
      </div>
      {!results && !loading && !error && (
        <div className="search-prompt">
          <Compass size={23} />
          <p>
            There’s always another connection.
            <br />
            Search to find yours.
          </p>
        </div>
      )}
    </>
  );
}
