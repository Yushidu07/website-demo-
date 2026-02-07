import { useMemo, useState } from "react";
import { Send, Sparkles, X } from "lucide-react";
import { supabase } from "@/integrations/supabase/client";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { cn } from "@/lib/utils";

type ChatMsg = {
  role: "user" | "assistant";
  content: string;
};

export function SiteChatWidget() {
  const [open, setOpen] = useState(false);
  const [pending, setPending] = useState(false);
  const [input, setInput] = useState("");
  const [messages, setMessages] = useState<ChatMsg[]>([
    {
      role: "assistant",
      content:
        "ආයුබෝවන්! මට ඔබට Academic Hub links, Services, Counseling ගැන උදව් කරන්න පුළුවන්. ඔබට මොනවද දැනගන්න ඕනේ?",
    },
  ]);

  const lastForPrompt = useMemo(() => messages.slice(-12), [messages]);

  const send = async () => {
    const text = input.trim();
    if (!text || pending) return;

    setInput("");
    setPending(true);

    const next = [...messages, { role: "user", content: text } as const];
    setMessages(next);

    try {
      const { data, error } = await supabase.functions.invoke("site-chat", {
        body: { messages: [...lastForPrompt, { role: "user", content: text }] },
      });
      if (error) throw error;

      const answer = (data?.message as string | undefined)?.trim();
      setMessages((prev) => [...prev, { role: "assistant", content: answer || "Sorry—මට දැන් respond කරන්න බැරිවුණා. ටිකක් පස්සේ නැවත උත්සාහ කරමු." }]);
    } catch (e) {
      console.warn("chat failed", e);
      setMessages((prev) => [...prev, { role: "assistant", content: "Connection එකේ ගැටළුවක් වගේ. ටිකක් පස්සේ නැවත try කරන්න." }]);
    } finally {
      setPending(false);
    }
  };

  return (
    <>
      <div className="fixed bottom-6 right-6 z-50">
        <Button
          variant="hero"
          className="rounded-full shadow-glow"
          onClick={() => setOpen((v) => !v)}
          aria-label={open ? "Close chat assistant" : "Open chat assistant"}
        >
          <Sparkles className="h-4 w-4" />
          Chat
        </Button>
      </div>

      {open ? (
        <div
          className="fixed bottom-6 right-6 z-50 w-[min(26rem,calc(100vw-1.5rem))] max-h-[calc(100vh-1.5rem)] overflow-hidden rounded-3xl border border-border/70 bg-background/30 shadow-glow backdrop-blur-2xl"
          role="dialog"
          aria-label="AI Assistant"
        >
          <div className="flex items-center justify-between gap-4 border-b border-border/60 px-5 py-4">
            <div className="font-display text-lg tracking-tight">AI Assistant</div>
            <Button variant="glass" size="icon" onClick={() => setOpen(false)} aria-label="Close">
              <X className="h-4 w-4" />
            </Button>
          </div>

          <div className="max-h-[55vh] space-y-3 overflow-auto px-5 py-4">
            {messages.map((m, i) => (
              <div
                key={i}
                className={cn(
                  "w-fit max-w-[85%] rounded-2xl border border-border/70 px-4 py-3 text-sm leading-relaxed",
                  m.role === "user" ? "ml-auto bg-primary/8" : "bg-background/20",
                )}
              >
                {m.content}
              </div>
            ))}
            {pending ? (
              <div className="w-fit max-w-[85%] rounded-2xl border border-border/70 bg-background/20 px-4 py-3 text-sm text-muted-foreground">
                Typing…
              </div>
            ) : null}
          </div>

          <div className="border-t border-border/60 px-5 py-4">
            <form
              className="flex items-center gap-2"
              onSubmit={(e) => {
                e.preventDefault();
                void send();
              }}
            >
              <Input
                value={input}
                onChange={(e) => setInput(e.target.value)}
                placeholder="Type your message…"
                className="glass"
                disabled={pending}
              />
              <Button type="submit" variant="premium" disabled={pending || !input.trim()} aria-label="Send">
                <Send className="h-4 w-4" />
              </Button>
            </form>
          </div>
        </div>
      ) : null}
    </>
  );
}
