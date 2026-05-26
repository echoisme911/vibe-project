import { createFileRoute } from "@tanstack/react-router";
import { AppLayout } from "@/components/AppLayout";
import { ChatView } from "@/components/ChatView";
import { SiteFooter } from "@/components/SiteFooter";

export const Route = createFileRoute("/")({
  component: Index,
  head: () => ({
    meta: [
      { title: "Vibe Studio — From idea to sound" },
      {
        name: "description",
        content:
          "Compose songs, music videos and visuals from a single line of language.",
      },
      { property: "og:title", content: "Vibe Studio — From idea to sound" },
      {
        property: "og:description",
        content:
          "Compose songs, music videos and visuals from a single line of language.",
      },
    ],
  }),
});

function Index() {
  return (
    <AppLayout ambient={false}>
      <div className="bg-background">
        <ChatView />
        <SiteFooter />
      </div>
    </AppLayout>
  );
}
