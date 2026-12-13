import { GitBranch } from "lucide-react";
import { Modal, Notice, Spinner } from "@/components/shared";

export type NodeForm = { title: string; description: string; sourceUrl: string };
interface Props {
  nodeModal: "add" | "edit";
  topic: string;
  form: NodeForm;
  setForm: (form: NodeForm) => void;
  formError: string;
  busy: boolean;
  saveNode: (event: React.FormEvent) => void;
  close: () => void;
}
export function NodeDialog({
  nodeModal,
  topic,
  form,
  setForm,
  formError,
  busy,
  saveNode,
  close,
}: Props) {
  return (
    <Modal
      title={nodeModal === "add" ? "One thought leads to…" : "Give this idea a little more shape."}
      onClose={() => {
        if (!busy) close();
      }}
    >
      <p className="modal-description">
        {nodeModal === "add"
          ? `Add a connection to “${topic}”.`
          : "Add context and a source so others can follow your thinking."}
      </p>
      <form onSubmit={saveNode}>
        <label className="field-label">
          Idea
          <input
            autoFocus
            required
            maxLength={120}
            value={form.title}
            placeholder="What’s the connection?"
            onChange={(event) => setForm({ ...form, title: event.target.value })}
          />
        </label>
        <label className="field-label">
          Notes <span>optional</span>
          <textarea
            rows={4}
            maxLength={3000}
            value={form.description}
            placeholder="What makes this interesting?"
            onChange={(event) => setForm({ ...form, description: event.target.value })}
          />
        </label>
        <label className="field-label">
          Source link <span>optional</span>
          <input
            type="url"
            maxLength={2048}
            placeholder="https://…"
            value={form.sourceUrl}
            onChange={(event) => setForm({ ...form, sourceUrl: event.target.value })}
          />
        </label>
        {formError && <Notice message={formError} />}
        <button className="button orange full-width" disabled={busy || !form.title.trim()}>
          {busy ? <Spinner /> : <GitBranch size={16} />}{" "}
          {nodeModal === "add" ? "Connect this idea" : "Save changes"}
        </button>
      </form>
    </Modal>
  );
}
