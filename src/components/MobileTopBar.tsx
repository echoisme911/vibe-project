import { Link } from "@tanstack/react-router";
import { Menu } from "lucide-react";
import { useState } from "react";
import { Sheet, SheetContent, SheetTrigger } from "@/components/ui/sheet";
import { AppSidebar } from "@/components/AppSidebar";
import { VibeLogo } from "@/components/VibeLogo";



export function MobileTopBar() {
  const [open, setOpen] = useState(false);
  return (
    <header
      className="md:hidden sticky z-30 h-14 flex items-center gap-2 px-4 border-b border-border bg-background/80 backdrop-blur"
      style={{ top: "var(--app-top-offset, 0px)" }}
    >
      <Sheet open={open} onOpenChange={setOpen}>
        <SheetTrigger asChild>
          <button
            aria-label="Open menu"
            className="size-9 grid place-items-center -ml-2 rounded-md hover:bg-[var(--chip-bg)] transition-colors"
          >
            <Menu className="size-4" strokeWidth={1.75} />
          </button>
        </SheetTrigger>
        <SheetContent side="left" className="p-0 w-[280px] max-w-[85vw]">
          <div onClick={() => setOpen(false)}>
            <AppSidebar inSheet />
          </div>
        </SheetContent>
      </Sheet>
      <Link to="/" className="flex items-center flex-1 min-w-0" aria-label="Vibe Studio — Home">
        <VibeLogo height={22} />
      </Link>


    </header>
  );
}
