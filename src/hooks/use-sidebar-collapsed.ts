import { useEffect, useState } from "react";

const KEY = "v0music.sidebar.collapsed";
const EVT = "v0music:sidebar-collapsed-change";

function read(): boolean {
  if (typeof window === "undefined") return false;
  try {
    return localStorage.getItem(KEY) === "1";
  } catch {
    return false;
  }
}

export function useSidebarCollapsed(): [boolean, (next: boolean) => void] {
  const [collapsed, setCollapsedState] = useState<boolean>(false);

  useEffect(() => {
    setCollapsedState(read());
    const onChange = () => setCollapsedState(read());
    window.addEventListener(EVT, onChange);
    window.addEventListener("storage", onChange);
    return () => {
      window.removeEventListener(EVT, onChange);
      window.removeEventListener("storage", onChange);
    };
  }, []);

  const setCollapsed = (next: boolean) => {
    try {
      localStorage.setItem(KEY, next ? "1" : "0");
    } catch {
      /* ignore */
    }
    setCollapsedState(next);
    window.dispatchEvent(new CustomEvent(EVT));
  };

  return [collapsed, setCollapsed];
}
