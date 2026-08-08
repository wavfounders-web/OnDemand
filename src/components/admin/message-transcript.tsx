import { format } from "date-fns";

interface TranscriptMessage {
  id: string;
  senderName: string;
  content: string;
  createdAt: Date;
}

interface MessageTranscriptProps {
  messages: TranscriptMessage[];
}

export function MessageTranscript({ messages }: MessageTranscriptProps) {
  if (messages.length === 0) {
    return <p className="text-sm text-ink-faint">No messages were exchanged for this booking.</p>;
  }

  return (
    <div className="max-h-64 space-y-2 overflow-y-auto rounded-xl border border-hairline bg-panel-muted p-3">
      {messages.map((message) => (
        <div key={message.id} className="rounded-lg bg-panel px-3 py-2 text-sm shadow-sm">
          <div className="flex items-baseline justify-between gap-2">
            <p className="font-medium text-ink">{message.senderName}</p>
            <p className="shrink-0 text-[11px] text-ink-faint">{format(message.createdAt, "MMM d, h:mm a")}</p>
          </div>
          <p className="mt-0.5 text-ink-soft">{message.content}</p>
        </div>
      ))}
    </div>
  );
}
