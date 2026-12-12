"use client";

import { useState } from "react";
import { Check, Mail, Send, Trash2 } from "lucide-react";
import { cn } from "@/lib/utils";

export type InboxMessageItem = {
  id: number;
  name: string;
  email: string;
  body: string;
  telegramDelivered: boolean;
  isRead: boolean;
  createdAt: string;
};

export function InboxList({ initialMessages }: { initialMessages: InboxMessageItem[] }) {
  const [messages, setMessages] = useState(initialMessages);
  const [busyId, setBusyId] = useState<number | null>(null);

  const toggleRead = async (msg: InboxMessageItem) => {
    setBusyId(msg.id);
    try {
      const res = await fetch(`/api/admin/messages/${msg.id}`, {
        method: "PATCH",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ isRead: !msg.isRead }),
      });
      if (res.ok) {
        setMessages((prev) =>
          prev.map((item) =>
            item.id === msg.id ? { ...item, isRead: !item.isRead } : item
          )
        );
      }
    } finally {
      setBusyId(null);
    }
  };

  const remove = async (id: number) => {
    setBusyId(id);
    try {
      const res = await fetch(`/api/admin/messages/${id}`, {
        method: "DELETE",
      });
      if (res.ok) {
        setMessages((prev) => prev.filter((item) => item.id !== id));
      }
    } finally {
      setBusyId(null);
    }
  };

  if (messages.length === 0) {
    return (
      <div className="border-border bg-bg text-fg-subtle rounded-xl border p-12 text-center text-xs">
        Inbox is empty. Messages sent via _contact_me will appear here.
      </div>
    );
  }

  return (
    <div className="space-y-3">
      {messages.map((msg) => (
        <article
          key={msg.id}
          className={cn(
            "rounded-xl border p-5 transition-colors",
            msg.isRead
              ? "border-border bg-bg/70"
              : "border-accent/50 bg-bg"
          )}
        >
          <div className="flex flex-wrap items-start justify-between gap-3">
            <div>
              <div className="flex flex-wrap items-center gap-2 text-sm">
                {!msg.isRead && (
                  <span className="bg-accent h-2 w-2 rounded-full" />
                )}
                <span className="text-fg">{msg.name}</span>
                <a
                  href={`mailto:${msg.email}`}
                  className="text-blue hover:underline text-xs"
                >
                  {msg.email}
                </a>
              </div>

              <div className="text-fg-subtle mt-1 flex flex-wrap items-center gap-3 text-[11px]">
                <span>{new Date(msg.createdAt).toLocaleString("en-GB")}</span>
                <span className="inline-flex items-center gap-1">
                  <Send className="h-3 w-3" />
                  {msg.telegramDelivered ? "Telegram delivered" : "DB only"}
                </span>
              </div>
            </div>

            <div className="flex items-center gap-2">
              <a
                href={`mailto:${msg.email}?subject=Re:%20Portfolio%20message`}
                className="border-border bg-surface text-fg-muted hover:border-fg-subtle hover:text-fg inline-flex items-center gap-1.5 rounded-md border px-2.5 py-1 text-xs transition-colors"
              >
                <Mail className="h-3.5 w-3.5" />
                <span>reply</span>
              </a>

              <button
                type="button"
                disabled={busyId === msg.id}
                onClick={() => toggleRead(msg)}
                className="border-border bg-surface text-fg-muted hover:border-fg-subtle hover:text-fg inline-flex cursor-pointer items-center gap-1.5 rounded-md border px-2.5 py-1 text-xs transition-colors disabled:opacity-50"
              >
                <Check className="h-3.5 w-3.5" />
                <span>{msg.isRead ? "mark unread" : "mark read"}</span>
              </button>

              <button
                type="button"
                disabled={busyId === msg.id}
                onClick={() => remove(msg.id)}
                className="border-border bg-surface text-red hover:border-red/60 inline-flex cursor-pointer items-center gap-1 rounded-md border px-2 py-1 text-xs transition-colors disabled:opacity-50"
                aria-label="Delete message"
              >
                <Trash2 className="h-3.5 w-3.5" />
              </button>
            </div>
          </div>

          <p className="border-border/70 text-fg-muted mt-4 whitespace-pre-wrap border-t pt-3 text-xs leading-relaxed">
            {msg.body}
          </p>
        </article>
      ))}
    </div>
  );
}
