import { Outlet, Link, createRootRoute, HeadContent, Scripts } from "@tanstack/react-router";
import { useEffect } from "react";
import { initTheme } from "@/hooks/use-theme";
import { AuthDialog } from "@/components/AuthDialog";
import { AuthProvider } from "@/lib/auth";
import { Toaster } from "@/components/ui/sonner";

import appCss from "../styles.css?url";

// Inline script: default to dark unless the user explicitly chose light.
const themeInitScript = `(function(){try{var v=localStorage.getItem('vibe.theme');if(v!=='light')document.documentElement.classList.add('dark');}catch(e){document.documentElement.classList.add('dark');}})();`;

function NotFoundComponent() {
  return (
    <div className="flex min-h-screen items-center justify-center bg-background px-4">
      <div className="max-w-md text-center">
        <div className="kicker mb-6">Page not found</div>
        <h1 className="display display-lg">
          404<span className="text-[var(--accent-orange)]">.</span>
        </h1>
        <div className="hr-thick my-8" />
        <p className="text-[15px] text-muted-foreground leading-relaxed">
          The page you&rsquo;re looking for doesn&rsquo;t exist or has been moved.
        </p>
        <div className="mt-8">
          <Link
            to="/"
            className="inline-flex items-center gap-2 rounded-md bg-[var(--accent-orange)] text-white px-5 h-10 text-[13px] font-medium hover:opacity-90 transition-opacity"
          >
            Return home →
          </Link>
        </div>
      </div>
    </div>
  );
}

export const Route = createRootRoute({
  head: () => ({
    meta: [
      { charSet: "utf-8" },
      { name: "viewport", content: "width=device-width, initial-scale=1" },
      { title: "Vibe Studio — From idea to sound" },
      {
        name: "description",
        content:
          "Compose songs, music videos and visuals from a single line of language. AI music studio for creators.",
      },
      { name: "author", content: "Vibe Studio" },
      { property: "og:title", content: "Vibe Studio — From idea to sound" },
      {
        property: "og:description",
        content: "Compose songs, music videos and visuals from a single line of language.",
      },
      { property: "og:type", content: "website" },
      { property: "og:site_name", content: "Vibe Studio" },
      { name: "twitter:card", content: "summary_large_image" },
    ],
    links: [
      {
        rel: "stylesheet",
        href: appCss,
      },
    ],
  }),
  shellComponent: RootShell,
  component: RootComponent,
  notFoundComponent: NotFoundComponent,
});

function RootShell({ children }: { children: React.ReactNode }) {
  return (
    <html lang="en" suppressHydrationWarning>
      <head>
        <HeadContent />
        <script dangerouslySetInnerHTML={{ __html: themeInitScript }} />
      </head>
      <body>
        {children}
        <Scripts />
      </body>
    </html>
  );
}

function RootComponent() {
  useEffect(() => {
    initTheme();
  }, []);
  return (
    <AuthProvider>
      <Outlet />
      <AuthDialog />
      <Toaster position="bottom-right" />
    </AuthProvider>
  );
}
