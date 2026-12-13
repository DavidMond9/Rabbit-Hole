import { useState } from "react";
import { Check, Trash2 } from "lucide-react";
import { categories, Modal, Notice, Spinner } from "@/components/shared";
import type { TopicMap } from "@/lib/types";

type MapDetails = Pick<TopicMap, "title" | "description" | "category">;
interface Props {
  map: MapDetails;
  busy: boolean;
  error: string;
  onSave: (details: MapDetails) => void;
  onClose: () => void;
  onDelete: () => void;
}

export function DetailsDialog({ map, busy, error, onSave, onClose, onDelete }: Props) {
  const [title, setTitle] = useState(map.title);
  const [description, setDescription] = useState(map.description);
  const [category, setCategory] = useState(map.category);

  return (
    <Modal title="Edit map details" onClose={onClose}>
      <form
        onSubmit={(event) => {
          event.preventDefault();
          if (title.trim() && !busy) onSave({ title: title.trim(), description, category });
        }}
      >
        <label className="field-label">
          Map title
          <input
            required
            maxLength={120}
            value={title}
            onChange={(event) => setTitle(event.target.value)}
          />
        </label>
        <label className="field-label">
          Category
          <select
            value={category}
            onChange={(event) => setCategory(event.target.value as MapDetails["category"])}
          >
            {categories.map((value) => (
              <option key={value}>{value}</option>
            ))}
          </select>
        </label>
        <label className="field-label">
          Description
          <textarea
            rows={4}
            maxLength={2000}
            value={description}
            onChange={(event) => setDescription(event.target.value)}
          />
        </label>
        {error && <Notice message={error} />}
        <button className="button orange full-width" disabled={busy || !title.trim()}>
          {busy ? <Spinner /> : <Check size={16} />} Save map details
        </button>
        <button type="button" className="delete-branch" disabled={busy} onClick={onDelete}>
          <Trash2 size={13} /> Delete this map
        </button>
      </form>
    </Modal>
  );
}
