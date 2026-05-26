import { createFileRoute, useNavigate, useParams } from "@tanstack/react-router";
import { AppLayout } from "@/components/AppLayout";
import { ChatView } from "@/components/ChatView";
import { useEffect } from "react";
import { chatStore, useConversation } from "@/lib/chat-store";

export const Route = createFileRoute("/c/$chatId")({
  component: ChatPage,
  head: () => ({
    meta: [
      { title: "Session — Vibe Studio" },
      { name: "robots", content: "noindex" },
    ],
  }),
});

function ChatPage() {
  const { chatId } = useParams({ from: "/c/$chatId" });
  const conv = useConversation(chatId);
  const navigate = useNavigate();

  useEffect(() => {
    if (!chatId || conv) return;
    // useConversation may need a tick to hydrate from localStorage on first mount.
    // Verify via direct store read before redirecting.
    const t = setTimeout(() => {
      if (!chatStore.get(chatId)) {
        navigate({ to: "/" });
      }
    }, 60);
    return () => clearTimeout(t);
  }, [chatId, conv, navigate]);

  return (
    <AppLayout ambient={false} showPlayer={false}>
      <ChatView conversationId={chatId} />
    </AppLayout>
  );
}
