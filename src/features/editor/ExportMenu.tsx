import { useState } from "react";
import { Download } from "lucide-react";
import { Modal } from "@/components/shared";
import type { TopicMap } from "@/lib/types";
import { exportJSON, exportName, exportMarkdown } from "./exports";

export function ExportMenu({ map }: { map: TopicMap }) {
  const [open, setOpen] = useState(false);

  function download(data: string, type: string, extension: string) {
    const url = URL.createObjectURL(new Blob([data], { type }));
    const link = document.createElement("a");
    link.href = url;
    link.download = exportName(map.title) + extension;
    link.click();
    setTimeout(() => URL.revokeObjectURL(url), 1000);
    setOpen(false);
  }

  return (
    <>
      <button
        className="icon-button"
        aria-label="Export map"
        title="Export map"
        onClick={() => setOpen(true)}
      >
        <Download size={17} />
      </button>
      {open && (
        <Modal title="Export map" onClose={() => setOpen(false)}>
          <p className="modal-description">
            Download all {map.nodes.length} topics, notes and source links. Exporting keeps your sharing
            settings unchanged.
          </p>
          <button
            className="button dark full-width"
            onClick={() => download(exportJSON(map), "application/json", ".json")}
          >
            Download JSON
          </button>
          <button
            className="button subtle full-width"
            style={{ marginTop: 10 }}
            onClick={() => download(exportMarkdown(map), "text/markdown", ".md")}
          >
            Download Markdown outline
          </button>
        </Modal>
      )}
    </>
  );
}
