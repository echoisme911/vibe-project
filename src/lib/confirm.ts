import { toast } from "sonner";

interface ConfirmOptions {
  title: string;
  description?: string;
  confirmLabel?: string;
  destructive?: boolean;
}

/**
 * Toast-based confirmation. Replaces native window.confirm.
 * Resolves true if the user clicks the confirm action, false otherwise.
 */
export function confirmAction(opts: ConfirmOptions): Promise<boolean> {
  return new Promise((resolve) => {
    let settled = false;
    const id = toast(opts.title, {
      description: opts.description,
      duration: 8000,
      action: {
        label: opts.confirmLabel ?? (opts.destructive ? "Delete" : "Confirm"),
        onClick: () => {
          settled = true;
          resolve(true);
        },
      },
      cancel: {
        label: "Cancel",
        onClick: () => {
          settled = true;
          resolve(false);
        },
      },
      onDismiss: () => {
        if (!settled) resolve(false);
      },
      onAutoClose: () => {
        if (!settled) resolve(false);
      },
    });
    void id;
  });
}
