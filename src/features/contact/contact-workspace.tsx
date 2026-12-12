"use client";

import {
  FormEvent,
  KeyboardEvent,
  useEffect,
  useMemo,
  useRef,
  useState,
  useSyncExternalStore,
} from "react";
import { Check, Copy, Loader2, RotateCcw, Send, Terminal } from "lucide-react";
import type { PublicProfile } from "@/lib/content";
import { siteConfig } from "@/lib/site";
import { cn } from "@/lib/utils";
import {
  SNIPPET_TABS,
  buildSnippetLines,
  snippetToPlainText,
  type SnippetLang,
  type TokenTone,
} from "./code-snippets";
import { ContactSidebar } from "./contact-sidebar";

const emptySubscribe = () => () => {};

function useClientDateLabel() {
  return useSyncExternalStore(
    emptySubscribe,
    () => new Date().toUTCString(),
    () => ""
  );
}

type ResponseLog = {
  status: number;
  ok: boolean;
  durationMs: number;
  body: Record<string, unknown>;
};

const TONE_CLASS: Record<TokenTone, string> = {
  kw: "text-red",
  fn: "text-blue",
  str: "text-accent",
  key: "text-fg",
  comment: "text-comment",
  plain: "text-fg-muted",
};

export function ContactWorkspace({ profile }: { profile: PublicProfile }) {
  const dateLabel = useClientDateLabel();
  const startedAtRef = useRef<number>(0);

  const [formData, setFormData] = useState({
    name: "",
    email: "",
    body: "",
    website: "",
  });
  const [lang, setLang] = useState<SnippetLang>("curl");
  const [copiedSnippet, setCopiedSnippet] = useState(false);
  const [submitting, setSubmitting] = useState(false);
  const [success, setSuccess] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [responseLog, setResponseLog] = useState<ResponseLog | null>(null);

  useEffect(() => {
    startedAtRef.current = Date.now();
  }, []);

  const endpoint = `${siteConfig.baseUrl}/api/telegram`;

  const snippetLines = useMemo(
    () =>
      buildSnippetLines(lang, {
        name: formData.name,
        email: formData.email,
        body: formData.body,
        date: dateLabel,
        endpoint,
      }),
    [lang, formData.name, formData.email, formData.body, dateLabel, endpoint]
  );

  const activeTab = SNIPPET_TABS.find((t) => t.id === lang) ?? SNIPPET_TABS[0];

  const copySnippet = () => {
    navigator.clipboard?.writeText(snippetToPlainText(snippetLines));
    setCopiedSnippet(true);
    window.setTimeout(() => setCopiedSnippet(false), 1500);
  };

  const sendPayload = async () => {
    if (submitting) return;
    setSubmitting(true);
    setError(null);
    const t0 = performance.now();

    try {
      const response = await fetch("/api/telegram", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          ...formData,
          date: new Date().toUTCString(),
          startedAt: startedAtRef.current,
        }),
      });

      const durationMs = Math.max(1, Math.round(performance.now() - t0));
      const payload = (await response.json()) as Record<string, unknown>;

      setResponseLog({
        status: response.status,
        ok: response.ok,
        durationMs,
        body: payload,
      });

      if (!response.ok) {
        setError(
          typeof payload.error === "string"
            ? payload.error
            : "Failed to send message."
        );
        return;
      }

      setSuccess(true);
    } catch {
      const durationMs = Math.max(1, Math.round(performance.now() - t0));
      setResponseLog({
        status: 0,
        ok: false,
        durationMs,
        body: { error: "Network error" },
      });
      setError("Network error. Please try again.");
    } finally {
      setSubmitting(false);
    }
  };

  const handleSubmit = (e: FormEvent<HTMLFormElement>) => {
    e.preventDefault();
    void sendPayload();
  };

  const handleKeyDown = (e: KeyboardEvent<HTMLTextAreaElement>) => {
    if ((e.metaKey || e.ctrlKey) && e.key === "Enter") {
      e.preventDefault();
      if (formData.name.trim() && formData.email.trim() && formData.body.trim()) {
        void sendPayload();
      }
    }
  };

  const resetForm = () => {
    setSuccess(false);
    setError(null);
    setResponseLog(null);
    setFormData({ name: "", email: "", body: "", website: "" });
    startedAtRef.current = Date.now();
  };

  return (
    <div className="flex min-h-0 w-full flex-1 flex-col md:h-full md:flex-row md:overflow-hidden">
      <ContactSidebar profile={profile} />

      <div className="flex min-w-0 flex-1 flex-col md:h-full md:overflow-hidden">
        <div className="border-border bg-surface-raised/40 flex h-9 shrink-0 items-center justify-between gap-3 border-b px-4 text-[11px]">
          <div className="text-fg-subtle flex min-w-0 items-center gap-1.5 truncate">
            <span>contact</span>
            <span>/</span>
            <span className="text-fg">send_message</span>
          </div>
          <span className="text-fg-subtle hidden shrink-0 sm:inline">
            POST /api/telegram
          </span>
        </div>

        <div className="grid min-h-0 flex-1 grid-cols-1 lg:grid-cols-2 lg:overflow-hidden">
          <div className="border-border flex flex-col justify-between border-b p-5 sm:p-8 lg:overflow-y-auto lg:border-r lg:border-b-0">
            <div className="mx-auto w-full max-w-md">
              {success ? (
                <div className="border-border bg-bg rounded-xl border p-6 text-center">
                  <div className="bg-green/15 text-green mx-auto flex h-10 w-10 items-center justify-center rounded-full">
                    <Check className="h-5 w-5" />
                  </div>
                  <h2 className="text-fg mt-4 text-base font-normal">
                    Message delivered
                  </h2>
                  <p className="text-fg-muted mt-2 text-xs leading-relaxed">
                    Your message has been saved and forwarded. I will get back
                    to you soon.
                  </p>
                  <button
                    type="button"
                    onClick={resetForm}
                    className="border-border bg-surface text-fg hover:border-accent/60 mt-5 inline-flex cursor-pointer items-center gap-2 rounded-md border px-3.5 py-2 text-xs transition-colors"
                  >
                    <RotateCcw className="h-3.5 w-3.5" />
                    <span>_send_new_message</span>
                  </button>
                </div>
              ) : (
                <form onSubmit={handleSubmit} className="space-y-4">
                  <input
                    type="text"
                    name="website"
                    tabIndex={-1}
                    autoComplete="off"
                    value={formData.website}
                    onChange={(e) =>
                      setFormData((prev) => ({ ...prev, website: e.target.value }))
                    }
                    className="pointer-events-none fixed -left-[9999px] opacity-0"
                    aria-hidden="true"
                  />

                  <div className="space-y-1.5">
                    <label
                      htmlFor="contact-name"
                      className="text-fg-muted block text-xs"
                    >
                      _name:
                    </label>
                    <input
                      id="contact-name"
                      name="name"
                      type="text"
                      required
                      maxLength={120}
                      placeholder="John Doe"
                      value={formData.name}
                      onChange={(e) =>
                        setFormData((prev) => ({ ...prev, name: e.target.value }))
                      }
                      className="border-border bg-bg text-fg placeholder:text-fg-subtle focus:border-blue w-full rounded-lg border px-3.5 py-2.5 text-sm transition-colors focus:outline-none"
                    />
                  </div>

                  <div className="space-y-1.5">
                    <label
                      htmlFor="contact-email"
                      className="text-fg-muted block text-xs"
                    >
                      _email:
                    </label>
                    <input
                      id="contact-email"
                      name="email"
                      type="email"
                      required
                      maxLength={254}
                      placeholder="john@example.com"
                      value={formData.email}
                      onChange={(e) =>
                        setFormData((prev) => ({ ...prev, email: e.target.value }))
                      }
                      className="border-border bg-bg text-fg placeholder:text-fg-subtle focus:border-blue w-full rounded-lg border px-3.5 py-2.5 text-sm transition-colors focus:outline-none"
                    />
                  </div>

                  <div className="space-y-1.5">
                    <div className="flex items-center justify-between text-xs">
                      <label htmlFor="contact-message" className="text-fg-muted">
                        _message:
                      </label>
                      <span className="text-fg-subtle text-[11px]">
                        {formData.body.length}/4000
                      </span>
                    </div>
                    <textarea
                      id="contact-message"
                      name="message"
                      required
                      rows={5}
                      maxLength={4000}
                      placeholder="Project idea, collaboration, or just say hi..."
                      value={formData.body}
                      onChange={(e) =>
                        setFormData((prev) => ({ ...prev, body: e.target.value }))
                      }
                      onKeyDown={handleKeyDown}
                      className="border-border bg-bg text-fg placeholder:text-fg-subtle focus:border-blue w-full resize-y rounded-lg border px-3.5 py-2.5 text-sm leading-relaxed transition-colors focus:outline-none"
                    />
                  </div>

                  {error && (
                    <div className="border-red/40 bg-red/10 text-red rounded-lg border px-3 py-2 text-xs">
                      {"// "}
                      {error}
                    </div>
                  )}

                  <div className="flex flex-wrap items-center justify-between gap-3 pt-1">
                    <button
                      type="submit"
                      disabled={submitting}
                      className="border-border bg-surface-raised text-fg hover:border-accent/60 hover:bg-hover inline-flex cursor-pointer items-center gap-2 rounded-lg border px-4 py-2 text-xs transition-colors disabled:cursor-not-allowed disabled:opacity-60"
                    >
                      {submitting ? (
                        <Loader2 className="h-3.5 w-3.5 animate-spin" />
                      ) : (
                        <Send className="text-accent h-3.5 w-3.5" />
                      )}
                      <span>{submitting ? "sending..." : "_submit_message"}</span>
                    </button>

                    <span className="text-fg-subtle hidden text-[11px] sm:inline">
                      ⌘/Ctrl + Enter
                    </span>
                  </div>
                </form>
              )}

              {responseLog && (
                <div className="border-border bg-bg mt-6 rounded-xl border p-3.5 text-xs">
                  <div className="flex items-center justify-between gap-2 text-[11px]">
                    <span className="text-fg-subtle inline-flex items-center gap-1.5">
                      <Terminal className="h-3.5 w-3.5" />
                      <span>response</span>
                    </span>
                    <span
                      className={cn(
                        responseLog.ok ? "text-green" : "text-red"
                      )}
                    >
                      {responseLog.status > 0
                        ? `HTTP ${responseLog.status}`
                        : "ERR_NETWORK"}{" "}
                      · {responseLog.durationMs}ms
                    </span>
                  </div>
                  <pre className="text-fg-muted mt-2 overflow-x-auto text-[11px] leading-relaxed">
                    {JSON.stringify(responseLog.body, null, 2)}
                  </pre>
                </div>
              )}
            </div>
          </div>

          <div className="bg-bg/40 flex min-h-0 flex-col lg:overflow-hidden">
            <div className="border-border bg-bg/60 flex h-10 shrink-0 items-center justify-between gap-2 border-b px-4 text-xs">
              <div className="flex items-center gap-1" role="tablist" aria-label="Snippet language">
                {SNIPPET_TABS.map((tab) => (
                  <button
                    key={tab.id}
                    type="button"
                    role="tab"
                    aria-selected={lang === tab.id}
                    onClick={() => setLang(tab.id)}
                    className={cn(
                      "cursor-pointer rounded px-2.5 py-1 text-[11px] transition-colors",
                      lang === tab.id
                        ? "bg-surface-raised text-fg border-border border"
                        : "text-fg-muted hover:text-fg"
                    )}
                  >
                    {tab.label}
                  </button>
                ))}
              </div>

              <button
                type="button"
                onClick={copySnippet}
                className="text-fg-muted hover:text-fg inline-flex cursor-pointer items-center gap-1.5 rounded px-2 py-1 text-[11px] transition-colors"
                title={`Copy ${activeTab.filename}`}
              >
                {copiedSnippet ? (
                  <>
                    <Check className="text-green h-3.5 w-3.5" />
                    <span className="text-green">copied</span>
                  </>
                ) : (
                  <>
                    <Copy className="h-3.5 w-3.5" />
                    <span>copy</span>
                  </>
                )}
              </button>
            </div>

            <div className="flex-1 overflow-auto p-5 sm:p-6">
              <div className="text-fg-subtle mb-3 text-[11px]">
                {"// "}
                {activeTab.filename}
              </div>

              <div className="space-y-0.5 text-[12.5px] leading-6">
                {snippetLines.map((line, idx) => (
                  <div key={idx} className="flex gap-4">
                    <span className="text-fg-subtle/70 w-6 shrink-0 select-none text-right">
                      {idx + 1}
                    </span>
                    <div className="min-w-0 flex-1 whitespace-pre-wrap break-all">
                      {line.length === 0 ? (
                        "\u00A0"
                      ) : (
                        line.map((tok, tIdx) => (
                          <span
                            key={tIdx}
                            className={TONE_CLASS[tok.tone ?? "plain"]}
                          >
                            {tok.text}
                          </span>
                        ))
                      )}
                    </div>
                  </div>
                ))}
              </div>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
