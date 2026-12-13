import { Compass, Plus } from "lucide-react";
import { Notice } from "@/components/shared";
import { MapCard } from "./MapCard";
import type { useMaps } from "./useMaps";
import type { Scope } from "./filters";

interface Props {
  results: ReturnType<typeof useMaps>;
  scope: Scope;
  filtered: boolean;
  clear: () => void;
  create: () => void;
}

export function Results({ results, scope, filtered, clear, create }: Props) {
  const { maps, loading, loadingMore, error, hasMore, loadMore } = results;
  if (!loading && !error && !maps.length) {
    return (
      <div className="empty-state">
        <Compass size={35} />
        <h3>
          {filtered
            ? "No matching maps."
            : scope === "mine"
              ? "Your first map starts here."
              : "No public maps yet."}
        </h3>
        <p>
          {filtered
            ? "Try a different topic, or turn your search into a map."
            : "Start with a question and add your first connection."}
        </p>
        <div className="library-actions">
          {filtered && (
            <button className="text-button" onClick={clear}>
              Clear filters
            </button>
          )}
          <button className="button dark" onClick={create}>
            <Plus size={16} /> Create a map
          </button>
        </div>
      </div>
    );
  }

  return (
    <>
      <div className="map-grid" aria-busy={loading || loadingMore}>
        {loading
          ? [0, 1, 2].map((i) => (
              <div key={i} aria-hidden="true" className="map-card skeleton-card">
                <div className="skeleton-image" />
                <div className="skeleton-line" />
                <div className="skeleton-line short" />
              </div>
            ))
          : maps.map((map, index) => <MapCard key={map.id} map={map} index={index} />)}
      </div>
      {error && (
        <div>
          <Notice message={error} />
          <button className="text-button" onClick={loadMore}>
            Try again
          </button>
        </div>
      )}
      {!error && hasMore && (
        <button className="button dark more-maps" onClick={loadMore} disabled={loadingMore}>
          {loadingMore ? "Loading…" : "Load more maps"}
        </button>
      )}
    </>
  );
}
