"use client";

import { useEffect, useRef, useState, type FormEvent } from "react";
import { Send } from "lucide-react";

import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
interface ChatMessage {
  id: string;
  senderId: string;
  senderName: string;
  content: string;
  createdAt: string;
}

const POLL_INTERVAL_MS = 3000;

export function BookingChat({ bookingId, currentUserId }: { bookingId: string; currentUserId: string }) {
  const [messages, setMessages] = useState<ChatMessage[]>([]);
  const [draft, setDraft] = useState("");
  const [isSending, setIsSending] = useState(false);
  const latestTimestampRef = useRef<string | undefined>(undefined);
  const listEndRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    let cancelled = false;

    async function poll() {
      const since = latestTimestampRef.current;
      const url = since
        ? `/api/bookings/${bookingId}/messages?since=${encodeURIComponent(since)}`
        : `/api/bookings/${bookingId}/messages`;
      try {
        const response = await fetch(url);
        if (!response.ok) return;
        const data: { messages: ChatMessage[] } = await response.json();
        if (cancelled || data.messages.length === 0) return;

        setMessages((prev) => [...prev, ...data.messages]);
        latestTimestampRef.current = data.messages[data.messages.length - 1].createdAt;
      } catch {
        // Silently retry on the next poll tick.
      }
    }

    poll();
    const interval = setInterval(poll, POLL_INTERVAL_MS);
    return () => {
      cancelled = true;
      clearInterval(interval);
    };
  }, [bookingId]);

  useEffect(() => {
    listEndRef.current?.scrollIntoView({ behavior: "smooth" });
  }, [messages.length]);

  async function handleSubmit(event: FormEvent) {
    event.preventDefault();
    const content = draft.trim();
    if (!content || isSending) return;

    setIsSending(true);
    setDraft("");
    try {
      const response = await fetch(`/api/bookings/${bookingId}/messages`, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ content }),
      });
      if (response.ok) {
        const data: { message: ChatMessage } = await response.json();
        setMessages((prev) => [...prev, data.message]);
        latestTimestampRef.current = data.message.createdAt;
      }
    } finally {
      setIsSending(false);
    }
  }

  return (
    <div className="flex h-96 flex-col rounded-2xl border border-hairline bg-panel">
      <div className="flex-1 space-y-3 overflow-y-auto p-4">
        {messages.length === 0 ? (
          <p className="text-center text-sm text-ink-faint">No messages yet. Say hello!</p>
        ) : (
          messages.map((message) => {
            const isMine = message.senderId === currentUserId;
            return (
              <div key={message.id} className={`flex ${isMine ? "justify-end" : "justify-start"}`}>
                <div
                  className={`max-w-[75%] rounded-2xl px-4 py-2 text-sm ${
                    isMine ? "bg-brand-green-600 text-white" : "bg-panel-subtle text-ink"
                  }`}
                >
                  {!isMine ? <p className="mb-0.5 text-xs font-medium opacity-70">{message.senderName}</p> : null}
                  {message.content}
                </div>
              </div>
            );
          })
        )}
        <div ref={listEndRef} />
      </div>
      <form onSubmit={handleSubmit} className="flex items-center gap-2 border-t border-hairline p-3">
        <Input
          value={draft}
          onChange={(event) => setDraft(event.target.value)}
          placeholder="Type a message…"
          className="flex-1 rounded-lg border border-hairline-strong px-3 py-2 text-sm focus:border-brand-green-600"
        />
        <Button variant="unstyled" size="unstyled"
          type="submit"
          disabled={isSending || !draft.trim()}
          className="rounded-lg bg-neutral-900 p-2.5 text-white transition hover:bg-neutral-800 disabled:opacity-40"
          aria-label="Send message"
        >
          <Send className="h-4 w-4" />
        </Button>
      </form>
    </div>
  );
}
