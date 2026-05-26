import type { ReactNode } from "react";
import { AppSidebar } from "./AppSidebar";
import { MobileTopBar } from "./MobileTopBar";
import { MiniPlayer } from "./MiniPlayer";
import { PageBackground } from "./PageBackground";
import { usePlayer } from "@/lib/player-store";
import { useSidebarCollapsed } from "@/hooks/use-sidebar-collapsed";

export function AppLayout({
  children,
  ambient = true,
  showPlayer = true,
}: {
  children: ReactNode;
  /** Render the shared ambient background. Disable on routes (like the home hero) that paint their own richer backdrop. */
  ambient?: boolean;
  /** Render the global MiniPlayer bar. Disable on routes (like chat) that have inline playback. */
  showPlayer?: boolean;
}) {
  const { track } = usePlayer();
  const [collapsed] = useSidebarCollapsed();
  const hasPlayer = showPlayer && !!track;

  return (
    <>
      {showPlayer && <MiniPlayer />}
      <div
        className="min-h-screen flex text-foreground transition-[padding] duration-200"
        style={
          {
            "--app-bottom-offset": hasPlayer ? "5.5rem" : "0px",
            "--app-top-offset": "0px",
            "--sidebar-width": collapsed ? "56px" : "220px",
          } as React.CSSProperties
        }
      >
        <AppSidebar />
        <div className="flex-1 flex flex-col min-w-0 relative">
          {ambient && <PageBackground />}
          <MobileTopBar />
          <main className="flex-1 relative z-10" style={{ paddingBottom: "var(--app-bottom-offset, 0px)" }}>{children}</main>
        </div>
      </div>
    </>
  );
}
