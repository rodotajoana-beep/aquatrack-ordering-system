"use client";

import { useEffect, useRef, useState, type FormEvent } from "react";
import { usePathname } from "next/navigation";
import { MessagesSquare, Phone, Send, X } from "lucide-react";
import { useCart } from "./CartProvider";
import Notice from "@/components/Notice";
import { MAX_MESSAGE } from "@/lib/chat";

type Msg = { from: "user" | "bot"; text: string; answered?: boolean };

const WELCOME =
  "Hi! I can answer common questions using answers approved by the station staff. Please don't type phone numbers or addresses here.";
// Station contact shown when the chatbot cannot answer. Change to the real number.
const STATION_PHONE = "09234435478";

export default function ChatWidget() {
  const { itemCount } = useCart();
  const pathname = usePathname();
  const [open, setOpen] = useState(false);
  const [messages, setMessages] = useState<Msg[]>([]);
  const [text, setText] = useState("");
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const endRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    endRef.current?.scrollIntoView({ block: "end" });
  }, [messages, busy, open]);

  // Hidden on checkout so it never covers the form, like the cart bar.
  if (pathname.startsWith("/customer/checkout")) return null;

  // When the cart bar is showing, everything sits above it.
  const cartBarShowing = itemCount > 0;
  const buttonBottom = cartBarShowing ? "bottom-[7.5rem]" : "bottom-4";
  const panelBottom = cartBarShowing ? "bottom-[10.5rem]" : "bottom-[4.5rem]";

  async function send(e: FormEvent<HTMLFormElement>) {
    e.preventDefault();
    const message = text.trim();
    if (message === "" || busy) return;

    setMessages((m) => [...m, { from: "user", text: message }]);
    setText("");
    setBusy(true);
    setError(null);
    try {
      const res = await fetch("/api/chat", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ message }),
      });
      const data = await res.json().catch(() => null);
      if (!res.ok || typeof data?.answer !== "string") {
        setError(data?.error ?? "Could not get an answer. Please try again.");
      } else {
        setMessages((m) => [...m, { from: "bot", text: data.answer, answered: data.answered !== false }]);
      }
    } catch {
      setError("Could not reach the server. Check your connection and try again.");
    }
    setBusy(false);
  }

  return (
    <>
      {open && (
        <div
          role="dialog"
          aria-label="Chat with the AquaTrack assistant"
          onKeyDown={(e) => {
            if (e.key === "Escape") setOpen(false);
          }}
          className={`fixed right-4 z-40 flex w-[calc(100vw-2rem)] max-w-sm flex-col overflow-hidden rounded-2xl border border-line bg-white shadow-xl ${panelBottom}`}
        >
          <div className="flex items-center justify-between bg-navy px-4 py-3 text-white">
            <p className="font-semibold">Ask AquaTrack</p>
            <button
              type="button"
              onClick={() => setOpen(false)}
              aria-label="Close chat"
              className="grid size-8 place-items-center rounded-lg hover:bg-white/10"
            >
              <X size={18} aria-hidden />
            </button>
          </div>

          <div aria-live="polite" className="h-64 space-y-3 overflow-y-auto p-4">
            <p className="rounded-2xl bg-mist px-3 py-2 text-sm text-muted">{WELCOME}</p>
            {messages.map((m, i) => (
              <div key={i} className={m.from === "user" ? "flex justify-end" : "flex justify-start"}>
                <div className="max-w-[85%]">
                  <p
                    className={
                      m.from === "user"
                        ? "whitespace-pre-line rounded-2xl bg-ocean px-3 py-2 text-sm text-white"
                        : "whitespace-pre-line rounded-2xl bg-mist px-3 py-2 text-sm text-ink"
                    }
                  >
                    {m.text}
                  </p>
                  {m.from === "bot" && m.answered === false && (
                    <a
                      href={`tel:${STATION_PHONE}`}
                      className="mt-2 inline-flex items-center gap-2 rounded-lg bg-ocean px-3 py-2 text-sm font-medium text-white hover:opacity-90"
                    >
                      <Phone size={16} aria-hidden />
                      Talk to staff · {STATION_PHONE}
                    </a>
                  )}
                </div>
              </div>
            ))}
            {busy && <p className="text-sm text-muted">Looking for an answer...</p>}
            {error && <Notice variant="error">{error}</Notice>}
            <div ref={endRef} />
          </div>

          <p className="bg-mist px-4 py-2 text-xs text-muted">
            The chatbot can make mistakes. Staff confirmation is needed for orders.
          </p>

          <form onSubmit={send} className="flex gap-2 border-t border-line p-3">
            <input
              type="text"
              value={text}
              onChange={(e) => setText(e.target.value)}
              maxLength={MAX_MESSAGE}
              placeholder="Type your question"
              aria-label="Your question"
              autoFocus
              className="min-w-0 flex-1 rounded-lg border border-line px-3 py-2 text-sm text-ink focus:border-ocean focus:outline-none"
            />
            <button
              type="submit"
              disabled={busy || text.trim() === ""}
              aria-label="Send"
              className="grid size-10 shrink-0 place-items-center rounded-lg bg-ocean text-white hover:opacity-90 disabled:opacity-50"
            >
              <Send size={18} aria-hidden />
            </button>
          </form>
        </div>
      )}

      <button
        type="button"
        onClick={() => setOpen((o) => !o)}
        aria-expanded={open}
        aria-label={open ? "Close chat" : "Open chat"}
        className={`fixed right-4 z-40 grid size-12 place-items-center rounded-full bg-ocean text-white shadow-lg hover:opacity-90 ${buttonBottom}`}
      >
        {open ? <X size={22} aria-hidden /> : <MessagesSquare size={22} aria-hidden />}
      </button>
    </>
  );
}