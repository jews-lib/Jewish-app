"use client";

import { useEffect, useState } from "react";
import { Pencil, Plus, StickyNote, Trash2, X } from "lucide-react";
import type { Note } from "@/lib/types";
import { deleteNote, upsertNote } from "@/lib/store";
import { cn } from "@/lib/cn";

export function NotesPanel({
  open,
  onClose,
  reference,
  title,
  category,
  segment,
  notes,
}: {
  open: boolean;
  onClose: () => void;
  reference: string;
  title: string;
  category: string;
  segment?: number;
  notes: Note[];
}) {
  const [body, setBody] = useState("");
  const [editing, setEditing] = useState<Note | null>(null);

  useEffect(() => {
    if (!open) return;
    const existing =
      segment === undefined
        ? null
        : notes.find((note) => note.ref === reference && note.segment === segment) || null;
    setEditing(existing);
    setBody(existing?.body || "");
    // Only reset when the panel opens or targets a different verse.
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [open, segment, reference]);

  if (!open) return null;

  const save = () => {
    const value = body.trim();
    if (!value) return;
    upsertNote({
      id: editing?.id,
      ref: reference,
      title,
      body: value,
      category,
      segment: editing?.segment ?? segment,
    });
    setBody("");
    setEditing(null);
  };

  const startEdit = (note: Note) => {
    setEditing(note);
    setBody(note.body);
  };

  return (
    <div className="fixed inset-0 z-[70] flex items-end justify-center p-0 sm:items-center sm:p-4">
      <button
        type="button"
        aria-label="Close notes"
        className="absolute inset-0 bg-ink/40 backdrop-blur-sm"
        onClick={onClose}
      />
      <div className="relative flex max-h-[88vh] w-full max-w-lg flex-col overflow-hidden rounded-t-3xl border border-line bg-surface shadow-2xl sm:rounded-3xl">
        <div className="flex items-center justify-between border-b border-line px-5 py-4">
          <div>
            <div className="eyebrow">Your notes</div>
            <h2 className="mt-1 font-serif text-2xl font-semibold text-ink">
              {editing ? "Edit note" : "Add a note"}
            </h2>
            <div className="mt-0.5 text-[11px] text-muted">
              {title}
              {segment !== undefined ? ` · segment ${segment + 1}` : ""}
            </div>
          </div>
          <button type="button" className="btn-icon" onClick={onClose} aria-label="Close notes">
            <X className="h-5 w-5" />
          </button>
        </div>

        <div className="overflow-y-auto p-5">
          <textarea
            value={body}
            onChange={(event) => setBody(event.target.value)}
            rows={5}
            placeholder="What do you notice? A question, a connection, a word to carry…"
            className="input min-h-[130px] resize-y text-sm leading-6"
            autoFocus
          />
          <div className="mt-3 flex items-center justify-between gap-3">
            <span className="text-[10px] text-muted">
              Saved only in this browser.
            </span>
            <div className="flex gap-2">
              {editing && (
                <button
                  type="button"
                  className="btn-ghost"
                  onClick={() => {
                    setEditing(null);
                    setBody("");
                  }}
                >
                  Cancel
                </button>
              )}
              <button
                type="button"
                className="btn-primary"
                onClick={save}
                disabled={!body.trim()}
              >
                <Plus className="h-4 w-4" />
                {editing ? "Update note" : "Save note"}
              </button>
            </div>
          </div>

          <div className="mt-7">
            <div className="flex items-center justify-between">
              <h3 className="flex items-center gap-2 text-xs font-semibold uppercase tracking-[0.14em] text-muted">
                <StickyNote className="h-3.5 w-3.5 text-gold" />
                Notes on this text
              </h3>
              <span className="text-[10px] text-muted">{notes.length}</span>
            </div>
            <div className="mt-3 space-y-2">
              {notes.length === 0 ? (
                <div className="rounded-xl border border-dashed border-line px-4 py-6 text-center text-xs text-muted">
                  No notes yet. The first one is yours.
                </div>
              ) : (
                notes.map((note) => (
                  <div
                    key={note.id}
                    className={cn(
                      "rounded-xl border border-line bg-surface2/35 p-3",
                      editing?.id === note.id && "border-gold/40 bg-gold/5"
                    )}
                  >
                    <div className="flex items-start justify-between gap-3">
                      <div className="min-w-0 flex-1">
                        {note.segment !== undefined && (
                          <div className="mb-1 text-[9px] font-semibold uppercase tracking-[0.12em] text-gold">
                            On segment {note.segment + 1}
                          </div>
                        )}
                        <p className="whitespace-pre-wrap text-xs leading-5 text-ink">
                          {note.body}
                        </p>
                        <div className="mt-1.5 text-[9px] text-muted">
                          {new Date(note.updatedAt).toLocaleDateString("en-US", {
                            month: "short",
                            day: "numeric",
                            year: "numeric",
                          })}
                        </div>
                      </div>
                      <div className="flex shrink-0 gap-0.5">
                        <button
                          type="button"
                          className="btn-icon h-7 w-7"
                          onClick={() => startEdit(note)}
                          aria-label="Edit note"
                        >
                          <Pencil className="h-3 w-3" />
                        </button>
                        <button
                          type="button"
                          className="btn-icon h-7 w-7 hover:text-wine"
                          onClick={() => {
                            if (window.confirm("Delete this note?")) {
                              deleteNote(note.id);
                              if (editing?.id === note.id) {
                                setEditing(null);
                                setBody("");
                              }
                            }
                          }}
                          aria-label="Delete note"
                        >
                          <Trash2 className="h-3 w-3" />
                        </button>
                      </div>
                    </div>
                  </div>
                ))
              )}
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
