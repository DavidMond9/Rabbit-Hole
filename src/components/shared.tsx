"use client";

import Link from "next/link";
import { Rabbit, X, LoaderCircle } from "lucide-react";
import { useEffect, useId, useRef } from "react";
import type { TopicCategory } from "@/lib/types";

export const categories: TopicCategory[] = [
  "Science",
  "Technology",
  "Culture",
  "History",
  "Nature",
  "Ideas",
];
export const colors: Record<string, string> = {
  Science: "#e4eddf",
  Technology: "#e4e7ef",
  Culture: "#f2dfd4",
  History: "#eee5cf",
  Nature: "#dce9e2",
  Ideas: "#e9dfee",
};

export async function api<T>(url: string, init?: RequestInit): Promise<T> {
  const response = await fetch(url, {
    ...init,
    headers: { "Content-Type": "application/json", ...init?.headers },
  });
  const data = await response.json();
  if (!response.ok) throw new Error(data.error || "Something went wrong. Please try again.");
  return data as T;
}

export function Logo({ compact = false }: { compact?: boolean }) {
  return (
    <Link href="/" className="brand" aria-label="Rabbit Hole home">
      <span className="brand-mark">
        <Rabbit size={22} strokeWidth={1.8} />
      </span>
      {!compact && (
        <span>
          rabbit hole<span className="brand-dot">.</span>
        </span>
      )}
    </Link>
  );
}

export function Spinner() {
  return <LoaderCircle className="spin" size={17} aria-label="Loading" />;
}

export function Modal({
  title,
  onClose,
  children,
}: {
  title: string;
  onClose: () => void;
  children: React.ReactNode;
}) {
  const titleId = useId();
  const ref = useRef<HTMLDialogElement>(null);
  useEffect(() => {
    const dialog = ref.current;
    dialog?.showModal();
    return () => dialog?.close();
  }, []);
  return (
    <dialog
      ref={ref}
      className="modal"
      aria-labelledby={titleId}
      onCancel={(event) => {
        event.preventDefault();
        onClose();
      }}
      onClick={(event) => {
        if (event.target !== event.currentTarget) return;
        const box = event.currentTarget.getBoundingClientRect();
        if (
          event.clientX < box.left ||
          event.clientX > box.right ||
          event.clientY < box.top ||
          event.clientY > box.bottom
        )
          onClose();
      }}
    >
      <div className="modal-heading">
        <h2 id={titleId}>{title}</h2>
        <button onClick={onClose} className="icon-button" aria-label="Close dialog">
          <X size={20} />
        </button>
      </div>
      {children}
    </dialog>
  );
}

export function Notice({ message, kind = "error" }: { message: string; kind?: "error" | "info" }) {
  return (
    <div className={`notice ${kind}`} role={kind === "error" ? "alert" : "status"}>
      {message}
    </div>
  );
}
