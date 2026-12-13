import { useRef, useState } from "react";
import { useRouter } from "next/navigation";
import { LockKeyhole, Plus } from "lucide-react";
import { api, categories, Modal, Notice, Spinner } from "@/components/shared";
import type { TopicCategory, TopicMap } from "@/lib/types";

interface Props {
  onClose: () => void;
  initialTitle: string;
  initialCategory: string;
}

export function CreateMap({ onClose, initialTitle, initialCategory }: Props) {
  const router = useRouter();
  const [title, setTitle] = useState(initialTitle);
  const [description, setDescription] = useState("");
  const [category, setCategory] = useState<TopicCategory>(
    categories.find((c) => c === initialCategory) ?? "Ideas",
  );
  const [error, setError] = useState("");
  const [saving, setSaving] = useState(false);
  const pending = useRef(false);

  async function submit(event: React.FormEvent) {
    event.preventDefault();
    if (pending.current || !title.trim()) return;
    pending.current = true;
    setSaving(true);
    setError("");
    try {
      const { map } = await api<{ map: TopicMap }>("/api/maps", {
        method: "POST",
        body: JSON.stringify({ title: title.trim(), description: description.trim(), category }),
      });
      router.push(`/map/${encodeURIComponent(map.id)}`);
    } catch (reason) {
      pending.current = false;
      setSaving(false);
      setError(reason instanceof Error ? reason.message : "Unable to create map.");
    }
  }

  return (
    <Modal
      title="Where will your curiosity take you?"
      onClose={() => {
        if (!pending.current) onClose();
      }}
    >
      <p className="modal-description">
        Start with a topic or a question. You can connect the dots as you go.
      </p>
      <form onSubmit={submit} aria-busy={saving}>
        <label className="field-label">
          Your starting point
          <input
            autoFocus
            required
            maxLength={120}
            placeholder="Why do we dream?"
            value={title}
            disabled={saving}
            onChange={(event) => setTitle(event.target.value)}
          />
        </label>
        <label className="field-label">
          A little context <span>optional</span>
          <textarea
            maxLength={2000}
            rows={3}
            placeholder="What makes this worth exploring?"
            value={description}
            disabled={saving}
            onChange={(event) => setDescription(event.target.value)}
          />
        </label>
        <label className="field-label">
          Topic
          <select
            value={category}
            disabled={saving}
            onChange={(event) => setCategory(event.target.value as TopicCategory)}
          >
            {categories.map((item) => (
              <option key={item}>{item}</option>
            ))}
          </select>
        </label>
        <p className="privacy-note">
          <LockKeyhole size={14} /> Private until you publish. This browser’s cookie controls access.
        </p>
        {error && <Notice message={error} />}
        <button disabled={saving || !title.trim()} className="button orange full-width">
          {saving ? <Spinner /> : <Plus size={17} />}{" "}
          {saving ? "Creating map…" : "Create your rabbit hole"}
        </button>
      </form>
    </Modal>
  );
}
