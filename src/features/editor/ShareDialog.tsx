import { useRef, useState } from "react";
import { Copy } from "lucide-react";
import { Modal, Notice } from "@/components/shared";
import type { TopicMap } from "@/lib/types";

interface ShareProps {
  map: TopicMap;
  error: string;
  busy: boolean;
  onToggle: () => void;
  onClose: () => void;
}

export function ShareDialog({ map, busy, error, onToggle, onClose }: ShareProps) {
  const [status, setStatus] = useState("");
  const link = useRef<HTMLInputElement>(null);
  const local = ["localhost", "127.0.0.1", "[::1]"].includes(window.location.hostname);
  async function copy() {
    if (!link.current) return;
    try {
      await navigator.clipboard.writeText(link.current.value);
      setStatus("Link copied.");
    } catch {
      link.current?.select();
      setStatus("Copy the selected link with your browser’s copy command.");
    }
  }
  return (
    <Modal title="Share map" onClose={onClose}>
      {map.isOwner && (
        <div className="publish-setting">
          <div>
            <strong>{map.isPublic ? "Your map is public" : "Your map is private"}</strong>
            <p>
              {map.isPublic
                ? "Visible in Discover. Existing remixes survive unpublishing."
                : "Publish to let others explore and remix this map."}
            </p>
          </div>
          <button
            className={map.isPublic ? "toggle on" : "toggle"}
            role="switch"
            aria-label="Publish map"
            aria-checked={map.isPublic}
            disabled={busy}
            onClick={() => {
              setStatus("");
              onToggle();
            }}
          >
            <span />
          </button>
        </div>
      )}
      {error && <Notice message={error} />}
      {map.isPublic && (
        <>
          <p className="modal-description">
            {window.location.hash ? "Open at the selected topic" : "Open the full map"}
          </p>
          <div className="share-link">
            <input
              ref={link}
              readOnly
              aria-label="Map share link"
              value={window.location.href}
              onFocus={(event) => event.target.select()}
            />
            <button className="icon-button" aria-label="Copy share link" onClick={copy}>
              <Copy size={17} />
            </button>
          </div>
          <p role="status" className="sidebar-help">
            {status}
          </p>
          {local && (
            <Notice
              kind="info"
              message="This link points to this computer. Deploy the app to share across devices."
            />
          )}
        </>
      )}
    </Modal>
  );
}
