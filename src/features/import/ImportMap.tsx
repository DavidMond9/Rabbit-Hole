import { useRouter } from "next/navigation";
import { useRef, useState } from "react";
import { FileUp } from "lucide-react";
import { api, Modal, Notice } from "@/components/shared";
import { backupBytes } from "./limits";

export function ImportMap() {
  const router = useRouter();
  const [open, setOpen] = useState(false);
  const [error, setError] = useState("");
  const [busy, setBusy] = useState(false);
  const field = useRef<HTMLInputElement>(null);

  async function restore(event: React.FormEvent) {
    event.preventDefault();
    const file = field.current?.files?.[0];
    if (busy || !file) return;
    if (file.size > backupBytes) return setError("Choose a JSON backup under 7 MiB.");
    setBusy(true);
    setError("");
    try {
      const { map } = await api<{ map: { id: string } }>("/api/import", { method: "POST", body: file });
      router.push("/map/" + map.id);
    } catch (reason) {
      setError(reason instanceof Error ? reason.message : "Unable to restore this file.");
      setBusy(false);
    }
  }

  return (
    <>
      <button
        className="button subtle"
        style={{ marginTop: 18 }}
        onClick={() => {
          setError("");
          setOpen(true);
        }}
      >
        <FileUp size={16} /> Import JSON
      </button>
      {open && (
        <Modal
          title="Restore a map"
          onClose={() => {
            if (!busy) setOpen(false);
          }}
        >
          <p className="modal-description">
            Choose a Rabbit Hole JSON export. Your restored map starts private. Existing maps stay
            untouched.
          </p>
          <form onSubmit={restore}>
            <label className="field-label">
              JSON backup · up to 7 MiB
              <input
                required
                type="file"
                ref={field}
                accept=".json,application/json"
                disabled={busy}
                onChange={() => setError("")}
              />
            </label>
            {error && <Notice message={error} />}
            <button className="button orange full-width" disabled={busy}>
              {busy ? "Restoring…" : "Restore private copy"}
            </button>
          </form>
        </Modal>
      )}
    </>
  );
}
